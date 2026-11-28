/* mkv.js – lê faixas de um arquivo Matroska/WebM no navegador (sem enviar nada para a internet).
   probe(file)            -> { tracks, timescale, ... }
   extract(file, info, wanted(Set de números de faixa), onProgress, shouldCancel) -> { [num]: [{t,d,data}] }
   subToCues(track, frames) -> [[ini,fim,texto]]
   audioToMp4(track, frames) -> Blob (MP4 com a faixa de áudio escolhida) ou lança erro se o formato não for suportado */
(function (root) {
  var ID = {
    EBML: 0x1A45DFA3, Segment: 0x18538067, Info: 0x1549A966, TimeScale: 0x2AD7B1, Tracks: 0x1654AE6B, TrackEntry: 0xAE,
    Number: 0xD7, Type: 0x83, Codec: 0x86, Priv: 0x63A2, Lang: 0x22B59C, LangB: 0x22B59D, Name: 0x536E, Def: 0x88,
    DefDur: 0x23E383, Audio: 0xE1, Freq: 0xB5, Chan: 0x9F, Bits: 0x6264, Cluster: 0x1F43B675, CTime: 0xE7,
    SBlock: 0xA3, BGroup: 0xA0, Block: 0xA1, BDur: 0x9B, Cues: 0x1C53BB6B, Tags: 0x1254C367
  };

  /* ---------- leitura com janela ---------- */
  function Rd(file) { this.f = file; this.base = 0; this.buf = new Uint8Array(0); this.size = file.size; }
  Rd.prototype.get = async function (off, len) {
    len = Math.min(len, this.size - off);
    if (len <= 0) return new Uint8Array(0);
    if (off >= this.base && off + len <= this.base + this.buf.length) return this.buf.subarray(off - this.base, off - this.base + len);
    var want = Math.min(Math.max(len, 16384), this.size - off);
    this.buf = new Uint8Array(await this.f.slice(off, off + want).arrayBuffer());
    this.base = off;
    return this.buf.subarray(0, len);
  };

  function hdrMem(b, o) {
    if (o + 2 > b.length) return null;
    var l = b[o], n = 1, mask = 0x80, i;
    while (n <= 4 && !(l & mask)) { mask >>= 1; n++; }
    if (n > 4) return null;
    var id = 0; for (i = 0; i < n; i++) id = id * 256 + b[o + i];
    if (o + n >= b.length) return null;
    var s0 = b[o + n], m = 0x80, sn = 1;
    while (sn <= 8 && !(s0 & m)) { m >>= 1; sn++; }
    if (sn > 8) return null;
    var size = s0 & (m - 1), unknown = (s0 & (m - 1)) === (m - 1);
    for (i = 1; i < sn; i++) { var bi = b[o + n + i]; size = size * 256 + bi; if (bi !== 255) unknown = false; }
    return { id: id, hl: n + sn, size: unknown ? -1 : size, off: o };
  }
  async function hdr(rd, off) { var b = await rd.get(off, 12); var h = hdrMem(b, 0); if (h) h.off = off; return h; }
  function uint(b) { var v = 0; for (var i = 0; i < b.length; i++) v = v * 256 + b[i]; return v; }
  function str(b) { var s = ''; for (var i = 0; i < b.length && b[i] !== 0; i++) s += String.fromCharCode(b[i]); return s; }
  function utf8(b) { try { return new TextDecoder('utf-8').decode(b); } catch (e) { return str(b); } }
  function f32or64(b) { var dv = new DataView(b.buffer, b.byteOffset, b.byteLength); return b.length === 4 ? dv.getFloat32(0) : b.length === 8 ? dv.getFloat64(0) : 0; }
  function kids(b, start, end) {
    var out = [], o = start;
    while (o < end) {
      var h = hdrMem(b, o); if (!h) break;
      h.ds = o + h.hl; h.de = h.size < 0 ? end : Math.min(end, h.ds + h.size);
      out.push(h); o = h.de;
    }
    return out;
  }

  /* ---------- faixas ---------- */
  function parseTrackEntry(b, e) {
    var t = { num: 0, type: 0, codec: '', priv: null, lang: '', name: '', def: false, freq: 0, ch: 0, bits: 0, defDur: 0 };
    kids(b, e.ds, e.de).forEach(function (k) {
      var d = b.subarray(k.ds, k.de);
      if (k.id === ID.Number) t.num = uint(d);
      else if (k.id === ID.Type) t.type = uint(d);
      else if (k.id === ID.Codec) t.codec = str(d);
      else if (k.id === ID.Priv) t.priv = new Uint8Array(d);
      else if (k.id === ID.Lang && !t.lang) t.lang = str(d);
      else if (k.id === ID.LangB) t.lang = str(d);
      else if (k.id === ID.Name) t.name = utf8(d);
      else if (k.id === ID.Def) t.def = uint(d) === 1;
      else if (k.id === ID.DefDur) t.defDur = uint(d);
      else if (k.id === ID.Audio) {
        kids(b, k.ds, k.de).forEach(function (a) {
          var ad = b.subarray(a.ds, a.de);
          if (a.id === ID.Freq) t.freq = Math.round(f32or64(ad));
          else if (a.id === ID.Chan) t.ch = uint(ad);
          else if (a.id === ID.Bits) t.bits = uint(ad);
        });
      }
    });
    return t;
  }

  async function probe(file) {
    var rd = new Rd(file);
    var head = await rd.get(0, 4);
    if (head.length < 4 || uint(head) !== ID.EBML) throw new Error('não é Matroska/WebM');
    var h = await hdr(rd, 0);
    var off = h.hl + h.size;
    var seg = await hdr(rd, off);
    if (!seg || seg.id !== ID.Segment) throw new Error('segmento não encontrado');
    var segStart = off + seg.hl, segEnd = seg.size < 0 ? file.size : Math.min(file.size, segStart + seg.size);
    var pos = segStart, tracks = null, timescale = 1000000, firstCluster = -1;
    while (pos < segEnd) {
      var e = await hdr(rd, pos); if (!e) break;
      if (e.id === ID.Cluster) { firstCluster = pos; break; }
      if (e.size < 0) break;
      if (e.id === ID.Tracks) {
        var buf = new Uint8Array(await file.slice(pos + e.hl, pos + e.hl + e.size).arrayBuffer());
        tracks = [];
        kids(buf, 0, buf.length).forEach(function (k) { if (k.id === ID.TrackEntry) tracks.push(parseTrackEntry(buf, k)); });
      } else if (e.id === ID.Info) {
        var ib = new Uint8Array(await file.slice(pos + e.hl, pos + e.hl + e.size).arrayBuffer());
        kids(ib, 0, ib.length).forEach(function (k) { if (k.id === ID.TimeScale) timescale = uint(ib.subarray(k.ds, k.de)); });
      }
      pos += e.hl + e.size;
    }
    if (!tracks) throw new Error('lista de faixas não encontrada');
    return { tracks: tracks, timescale: timescale, segStart: segStart, segEnd: segEnd, firstCluster: firstCluster };
  }

  /* ---------- blocos ---------- */
  function vintMem(b, o) { // número de faixa / tamanho (marcador removido)
    var l = b[o], n = 1, mask = 0x80;
    while (n <= 8 && !(l & mask)) { mask >>= 1; n++; }
    var v = l & (mask - 1);
    for (var i = 1; i < n; i++) v = v * 256 + b[o + i];
    return { v: v, n: n };
  }
  function unlace(d, o, lacing) {
    var n = d[o] + 1, sizes = [], p = o + 1, i;
    if (lacing === 1) {
      for (i = 0; i < n - 1; i++) { var s = 0, bb; do { bb = d[p++]; s += bb; } while (bb === 255); sizes.push(s); }
    } else if (lacing === 3) {
      var f = vintMem(d, p); p += f.n; sizes.push(f.v);
      for (i = 1; i < n - 1; i++) {
        var r = vintMem(d, p); p += r.n;
        var bias = Math.pow(2, 7 * r.n - 1) - 1;
        sizes.push(sizes[i - 1] + (r.v - bias));
      }
    } else if (lacing === 2) {
      var each = Math.floor((d.length - p) / n); for (i = 0; i < n - 1; i++) sizes.push(each);
    }
    var used = 0; sizes.forEach(function (s) { used += s; });
    sizes.push(d.length - p - used);
    var out = []; for (i = 0; i < sizes.length; i++) { out.push(d.subarray(p, p + sizes[i])); p += sizes[i]; }
    return out;
  }
  // devolve [{track, rel, frames:[Uint8Array]}] a partir do payload de um (Simple)Block
  function parseBlock(d) {
    var tn = vintMem(d, 0), o = tn.n;
    var rel = (d[o] << 8) | d[o + 1]; if (rel & 0x8000) rel -= 0x10000;
    var flags = d[o + 2], lacing = (flags >> 1) & 3, body = o + 3;
    var frames = lacing ? unlace(d, body, lacing) : [d.subarray(body)];
    return { track: tn.v, rel: rel, frames: frames };
  }

  async function extract(file, info, wanted, onProgress, shouldCancel) {
    var rd = new Rd(file), out = {}; wanted.forEach(function (n) { out[n] = []; });
    var scale = info.timescale / 1e6; // ticks -> ms
    var pos = info.firstCluster, segEnd = info.segEnd, lastP = -1;
    if (pos < 0) return out;
    async function takeBlock(off, size, ctime, dur) {
      var tb = await rd.get(off, Math.min(size, 12));
      var tn = vintMem(tb, 0).v;
      if (!wanted.has(tn)) return;
      var d = await rd.get(off, size);
      var d2 = new Uint8Array(d); // cópia: a janela pode ser trocada depois
      var bl = parseBlock(d2), per = bl.frames.length;
      bl.frames.forEach(function (fr, i) {
        var t = (ctime + bl.rel) * scale;
        var dd = dur ? dur * scale / per : 0;
        out[bl.track].push({ t: t + i * dd, d: dd, data: fr });
      });
    }
    while (pos < segEnd) {
      if (shouldCancel && shouldCancel()) throw new Error('cancelado');
      var h = await hdr(rd, pos); if (!h) break;
      if (h.id !== ID.Cluster) { if (h.size < 0) break; pos += h.hl + h.size; continue; }
      var cEnd = h.size < 0 ? segEnd : Math.min(segEnd, pos + h.hl + h.size), inner = pos + h.hl, ctime = 0, restart = false;
      while (inner < cEnd) {
        var e = await hdr(rd, inner); if (!e) { inner = cEnd; break; }
        if (e.id === ID.Cluster) { cEnd = inner; restart = true; break; }
        var dEnd = e.size < 0 ? cEnd : inner + e.hl + e.size;
        if (e.id === ID.CTime) ctime = uint(await rd.get(inner + e.hl, e.size));
        else if (e.id === ID.SBlock) await takeBlock(inner + e.hl, e.size, ctime, 0);
        else if (e.id === ID.BGroup) {
          var gs = inner + e.hl, take = true;
          if (e.size > 4096) { // grupo grande (vídeo): olha o primeiro filho
            var fh = await hdr(rd, gs);
            if (fh && fh.id === ID.Block) { var tb = await rd.get(gs + fh.hl, 4); take = wanted.has(vintMem(tb, 0).v); }
            else take = false;
          }
          if (take) {
            var gb = new Uint8Array(await rd.get(gs, e.size)), dur = 0, blk = null;
            kids(gb, 0, gb.length).forEach(function (k) {
              if (k.id === ID.Block) blk = k; else if (k.id === ID.BDur) dur = uint(gb.subarray(k.ds, k.de));
            });
            if (blk) {
              var bl = parseBlock(gb.subarray(blk.ds, blk.de));
              if (wanted.has(bl.track)) bl.frames.forEach(function (fr, i) {
                var per = bl.frames.length;
                out[bl.track].push({ t: (ctime + bl.rel) * scale + i * (dur * scale / per), d: dur * scale / per, data: new Uint8Array(fr) });
              });
            }
          }
        }
        inner = dEnd;
      }
      pos = restart ? inner : cEnd;
      var p = Math.floor(pos / file.size * 100);
      if (onProgress && p !== lastP) { lastP = p; onProgress(p / 100); await new Promise(function (r) { setTimeout(r, 0); }); }
    }
    Object.keys(out).forEach(function (k) { out[k].sort(function (a, b) { return a.t - b.t; }); });
    return out;
  }

  /* ---------- legendas ---------- */
  function cleanTxt(t) {
    if (/\{[^}]*\\p[1-9]/.test(t)) return '';
    t = t.replace(/\\N/g, '\n').replace(/\\n/g, '\n').replace(/\\h/g, ' ');
    t = t.replace(/\{([^}]*)\}/g, function (mm, b) { var k = b.match(/\\(?:i[01]|b[01]|u[01]|an[1-9]|1?c&H[0-9A-Fa-f]{1,6}&?)(?![0-9A-Za-z])/g); return k ? '{' + k.join('') + '}' : ''; });
    t = t.replace(/<(?!\/?(?:i|b|u|font)\b)[^>]*>/gi, '');
    return t.trim();
  }
  function isTextSub(codec) { return /^S_TEXT\/(UTF8|ASS|SSA|WEBVTT)$/.test(codec); }
  function subToCues(track, frames) {
    var out = [];
    frames.forEach(function (f) {
      var txt = utf8(f.data);
      if (/^S_TEXT\/(ASS|SSA)$/.test(track.codec)) { var p = txt.split(','); txt = p.slice(8).join(','); }
      else if (track.codec === 'S_TEXT/WEBVTT') { var ls = txt.split('\n'); txt = ls.filter(function (l, i) { return !(i === 0 && /-->|^\S+:/.test(l) && false); }).join('\n'); }
      txt = cleanTxt(txt);
      if (txt) out.push([f.t / 1000, (f.t + (f.d || 3000)) / 1000, txt]);
    });
    out.sort(function (a, b) { return a[0] - b[0]; });
    return out;
  }

  /* ---------- áudio -> MP4 ---------- */
  function u32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
  function u16(n) { return [(n >>> 8) & 255, n & 255]; }
  function box(type, parts) {
    var body = []; (parts || []).forEach(function (p) { body.push(p); });
    var len = 8; body.forEach(function (p) { len += p.length; });
    var out = new Uint8Array(len); out.set(u32(len), 0);
    for (var i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    var o = 8; body.forEach(function (p) { out.set(p, o); o += p.length; });
    return out;
  }
  function A(arr) { return new Uint8Array(arr); }
  function desc(tag, payload) {
    var n = payload.length, hd = [tag];
    if (n < 128) hd.push(n); else hd.push(0x80 | (n >> 7), n & 127);
    var out = new Uint8Array(hd.length + n); out.set(hd, 0); out.set(payload, hd.length); return out;
  }
  function cat() { var l = 0, a = arguments, i; for (i = 0; i < a.length; i++) l += a[i].length; var o = new Uint8Array(l), p = 0; for (i = 0; i < a.length; i++) { o.set(a[i], p); p += a[i].length; } return o; }
  var AAC_RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];

  function supportedAudio(codec) { return /^A_(AAC|OPUS|FLAC)/.test(codec); }

  function audioToMp4(track, frames) {
    if (!frames.length) throw new Error('faixa vazia');
    var codec = track.codec, rate = track.freq || 48000, ch = track.ch || 2, entry, tscale = rate, delta;
    var priv = track.priv || new Uint8Array(0);
    if (/^A_AAC/.test(codec)) {
      var dec = cat(desc(0x05, priv));
      var cfg = cat(A([0x40, 0x15, 0, 0, 0]), A(u32(0)), A(u32(0)), dec);
      var es = cat(A(u16(0)), A([0]), desc(0x04, cfg), desc(0x06, A([2])));
      var esds = box('esds', [A([0, 0, 0, 0]), desc(0x03, es)]);
      entry = box('mp4a', [A([0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]), A(u16(ch)), A(u16(16)), A([0, 0, 0, 0]), A(u32(rate * 65536 >>> 0)), esds]);
      delta = function () { return 1024; };
    } else if (/^A_OPUS/.test(codec)) {
      var chans = priv.length >= 10 ? priv[9] : ch, pre = priv.length >= 12 ? (priv[10] | (priv[11] << 8)) : 312;
      var inRate = priv.length >= 16 ? (priv[12] | (priv[13] << 8) | (priv[14] << 16) | (priv[15] * 16777216)) : 48000;
      var gain = priv.length >= 18 ? (priv[16] | (priv[17] << 8)) : 0, fam = priv.length >= 19 ? priv[18] : 0;
      var dops = [A([0, chans]), A(u16(pre)), A(u32(inRate >>> 0)), A(u16(gain)), A([fam])];
      if (fam !== 0 && priv.length >= 19 + 2 + chans) dops.push(priv.subarray(19, 19 + 2 + chans));
      entry = box('Opus', [A([0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]), A(u16(chans)), A(u16(16)), A([0, 0, 0, 0]), A(u32(48000 * 65536 >>> 0)), box('dOps', dops)]);
      tscale = 48000; ch = chans;
      var dd = track.defDur ? Math.round(track.defDur / 1e9 * 48000) : 960;
      delta = function (i) { if (i + 1 < frames.length && !track.defDur) return Math.max(1, Math.round((frames[i + 1].t - frames[i].t) * 48)); return dd; };
    } else if (/^A_FLAC/.test(codec)) {
      if (priv.length < 8 + 34) throw new Error('FLAC sem cabeçalho');
      var si = priv.subarray(4, 8 + 34); si = new Uint8Array(si); si[0] |= 0x80;
      var bmin = (si[4] << 8) | si[5], bmax = (si[6] << 8) | si[7];
      var srate = (si[14] << 12) | (si[15] << 4) | (si[16] >> 4); if (srate) rate = srate;
      entry = box('fLaC', [A([0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]), A(u16(ch)), A(u16(16)), A([0, 0, 0, 0]), A(u32(rate * 65536 >>> 0)), box('dfLa', [A([0, 0, 0, 0]), si])]);
      tscale = rate;
      delta = function (i) { if (bmin === bmax && bmin) return bmin; if (i + 1 < frames.length) return Math.max(1, Math.round((frames[i + 1].t - frames[i].t) * rate / 1000)); return bmax || 4096; };
    } else throw new Error('formato de áudio não suportado: ' + codec);

    var n = frames.length, deltas = new Array(n), total = 0, i;
    for (i = 0; i < n; i++) { deltas[i] = delta(i); total += deltas[i]; }
    var runs = [], run = null;
    deltas.forEach(function (d) { if (run && run.d === d) run.c++; else { run = { c: 1, d: d }; runs.push(run); } });
    var stts = [A([0, 0, 0, 0]), A(u32(runs.length))]; runs.forEach(function (r) { stts.push(A(u32(r.c)), A(u32(r.d))); });
    var stsz = new Uint8Array(12 + 4 * n); stsz.set(u32(0), 0); stsz.set(u32(0), 4); stsz.set(u32(n), 8);
    var dataLen = 0; for (i = 0; i < n; i++) { stsz.set(u32(frames[i].data.length), 12 + 4 * i); dataLen += frames[i].data.length; }
    var durMs = Math.round(total / tscale * 1000);
    function moov(offset) {
      var stbl = box('stbl', [
        box('stsd', [A([0, 0, 0, 0]), A(u32(1)), entry]),
        box('stts', stts),
        box('stsc', [A([0, 0, 0, 0]), A(u32(1)), A(u32(1)), A(u32(n)), A(u32(1))]),
        box('stsz', [stsz]),
        box('stco', [A([0, 0, 0, 0]), A(u32(1)), A(u32(offset))])
      ]);
      var dinf = box('dinf', [box('dref', [A([0, 0, 0, 0]), A(u32(1)), box('url ', [A([0, 0, 0, 1])])])]);
      var minf = box('minf', [box('smhd', [A([0, 0, 0, 0, 0, 0, 0, 0])]), dinf, stbl]);
      var mdhd = box('mdhd', [A([0, 0, 0, 0]), A(u32(0)), A(u32(0)), A(u32(tscale)), A(u32(total)), A([0x55, 0xC4, 0, 0])]);
      var hdlr = box('hdlr', [A([0, 0, 0, 0]), A(u32(0)), A([0x73, 0x6F, 0x75, 0x6E]), A(u32(0)), A(u32(0)), A(u32(0)), A([0])]);
      var mdia = box('mdia', [mdhd, hdlr, minf]);
      var matrix = A([0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x40, 0, 0, 0]);
      var tkhd = box('tkhd', [A([0, 0, 0, 3]), A(u32(0)), A(u32(0)), A(u32(1)), A(u32(0)), A(u32(durMs)), A(u32(0)), A(u32(0)), A([0, 0, 1, 0]), A([0, 0]), matrix, A(u32(0)), A(u32(0))]);
      var mvhd = box('mvhd', [A([0, 0, 0, 0]), A(u32(0)), A(u32(0)), A(u32(1000)), A(u32(durMs)), A([0, 1, 0, 0]), A([1, 0]), A([0, 0]), A(u32(0)), A(u32(0)), matrix, A(new Array(24).fill(0)), A(u32(2))]);
      return box('moov', [mvhd, box('trak', [tkhd, mdia])]);
    }
    var ftyp = box('ftyp', [A([0x69, 0x73, 0x6F, 0x6D]), A(u32(512)), A([0x69, 0x73, 0x6F, 0x6D, 0x69, 0x73, 0x6F, 0x32, 0x6D, 0x70, 0x34, 0x31])]);
    var moovLen = moov(0).length;
    var mdatHead = new Uint8Array(8); mdatHead.set(u32(8 + dataLen), 0); mdatHead.set([0x6D, 0x64, 0x61, 0x74], 4);
    var parts = [ftyp, moov(ftyp.length + moovLen + 8), mdatHead];
    for (i = 0; i < n; i++) parts.push(frames[i].data);
    return new Blob(parts, { type: 'audio/mp4' });
  }

  function aacAdts() { /* reservado */ }

  root.MKV = { probe: probe, extract: extract, subToCues: subToCues, audioToMp4: audioToMp4, isTextSub: isTextSub, supportedAudio: supportedAudio, ID: ID };
})(typeof window !== 'undefined' ? window : globalThis);
