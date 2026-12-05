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
    SBlock: 0xA3, BGroup: 0xA0, Block: 0xA1, BDur: 0x9B, RefBlock: 0xFB, Attachments: 0x1941A469, AttFile: 0x61A7, AttName: 0x466E, AttMime: 0x4660, AttData: 0x465C, Video: 0xE0, PxW: 0xB0, PxH: 0xBA, Enc: 0x6D80, Cues: 0x1C53BB6B, Tags: 0x1254C367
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
    var t = { num: 0, type: 0, codec: '', priv: null, lang: '', name: '', def: false, freq: 0, ch: 0, bits: 0, defDur: 0, w: 0, h: 0, enc: false };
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
      else if (k.id === ID.Enc) t.enc = true;
      else if (k.id === ID.Video) {
        kids(b, k.ds, k.de).forEach(function (a) { var vd = b.subarray(a.ds, a.de); if (a.id === ID.PxW) t.w = uint(vd); else if (a.id === ID.PxH) t.h = uint(vd); });
      }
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
    var pos = segStart, tracks = null, timescale = 1000000, firstCluster = -1, attachments = [];
    while (pos < segEnd) {
      var e = await hdr(rd, pos); if (!e) break;
      if (e.id === ID.Cluster) { firstCluster = pos; break; }
      if (e.size < 0) break;
      if (e.id === ID.Tracks) {
        var buf = new Uint8Array(await file.slice(pos + e.hl, pos + e.hl + e.size).arrayBuffer());
        tracks = [];
        kids(buf, 0, buf.length).forEach(function (k) { if (k.id === ID.TrackEntry) tracks.push(parseTrackEntry(buf, k)); });
      } else if (e.id === ID.Attachments) {
        /* fontes embutidas (as legendas estilizadas usam): guarda só onde estão no arquivo */
        var ab = new Uint8Array(await file.slice(pos + e.hl, pos + e.hl + Math.min(e.size, 64 * 1048576)).arrayBuffer()), base = pos + e.hl;
        kids(ab, 0, ab.length).forEach(function (k) {
          if (k.id !== ID.AttFile) return;
          var a = { name: '', mime: '', off: 0, len: 0 };
          kids(ab, k.ds, k.de).forEach(function (q) {
            if (q.id === ID.AttName) a.name = utf8(ab.subarray(q.ds, q.de));
            else if (q.id === ID.AttMime) a.mime = str(ab.subarray(q.ds, q.de));
            else if (q.id === ID.AttData) { a.off = base + q.ds; a.len = q.de - q.ds; }
          });
          if (a.len) attachments.push(a);
        });
      } else if (e.id === ID.Info) {
        var ib = new Uint8Array(await file.slice(pos + e.hl, pos + e.hl + e.size).arrayBuffer());
        kids(ib, 0, ib.length).forEach(function (k) { if (k.id === ID.TimeScale) timescale = uint(ib.subarray(k.ds, k.de)); });
      }
      pos += e.hl + e.size;
    }
    if (!tracks) throw new Error('lista de faixas não encontrada');
    return { tracks: tracks, timescale: timescale, segStart: segStart, segEnd: segEnd, firstCluster: firstCluster, attachments: attachments };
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
    return { track: tn.v, rel: rel, frames: frames, key: !!(flags & 0x80) };
  }

  async function extract(file, info, wanted, onProgress, shouldCancel, refs, opts) {
    refs = refs || new Set(); opts = opts || {};
    var rd = new Rd(file), out = {}; wanted.forEach(function (n) { out[n] = []; });
    /* limite de memória: áudio sem compressão leve (FLAC de arquivo gigante) pode passar de vários GB e derrubar a aba.
       Passou do limite: larga os áudios (opts.soltar) e continua só com as legendas */
    var held = 0, maxB = opts.max || 0, soltar = opts.soltar || [];
    function conta(n) { if (!maxB) return; held += n; if (held > maxB && soltar.length) { soltar.forEach(function (t) { wanted.delete(t); out[t] = null; }); soltar = []; held = 0; out._grande = true; } }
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
      var isRef = refs.has(bl.track);
      bl.frames.forEach(function (fr, i) {
        if (!out[bl.track]) return;
        var t = (ctime + bl.rel) * scale;
        var dd = dur ? dur * scale / per : 0;
        if (isRef) out[bl.track].push({ t: t + i * dd, d: dd, k: bl.key, off: off + fr.byteOffset, len: fr.length });
        else { out[bl.track].push({ t: t + i * dd, d: dd, k: bl.key, data: fr }); conta(fr.length); }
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
            var gb = new Uint8Array(await rd.get(gs, e.size)), dur = 0, blk = null, hasRef = false;
            kids(gb, 0, gb.length).forEach(function (k) {
              if (k.id === ID.Block) blk = k; else if (k.id === ID.BDur) dur = uint(gb.subarray(k.ds, k.de)); else if (k.id === ID.RefBlock) hasRef = true;
            });
            if (blk) {
              var bl = parseBlock(gb.subarray(blk.ds, blk.de));
              if (wanted.has(bl.track)) bl.frames.forEach(function (fr, i) {
                if (!out[bl.track]) return;
                var per = bl.frames.length, tt = (ctime + bl.rel) * scale + i * (dur * scale / per);
                if (refs.has(bl.track)) out[bl.track].push({ t: tt, d: dur * scale / per, k: !hasRef, off: gs + fr.byteOffset, len: fr.length });
                else { out[bl.track].push({ t: tt, d: dur * scale / per, k: !hasRef, data: new Uint8Array(fr) }); conta(fr.length); }
              });
            }
          }
        }
        inner = dEnd;
      }
      pos = restart ? inner : cEnd;
      if (opts.parcial) await opts.parcial(out, ctime * scale / 1000);
      var p = Math.floor(pos / file.size * 100);
      if (onProgress && p !== lastP) { lastP = p; onProgress(p / 100); await new Promise(function (r) { setTimeout(r, 0); }); }
    }
    Object.keys(out).forEach(function (k) { if (!refs.has(+k) && Array.isArray(out[k])) out[k].sort(function (a, b) { return a.t - b.t; }); });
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

  /* descrição do áudio pro MP4: { entry, tscale, deltas } */
  function audioEntry(track, frames) {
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
    var deltas = new Array(frames.length);
    for (var i = 0; i < frames.length; i++) deltas[i] = delta(i);
    return { entry: entry, tscale: tscale, deltas: deltas };
  }
  var MATRIX = [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x40, 0, 0, 0];
  function runs(arr) { var r = [], cur = null; arr.forEach(function (d) { if (cur && cur.d === d) cur.c++; else { cur = { c: 1, d: d }; r.push(cur); } }); return r; }
  /* monta um trak. tk = { id, kind:'vide'|'soun', entry, tscale, deltas, sizes, offsets, cts?, sync?, w?, h?, delay?, durMs } */
  function trak(tk, big) {
    var n = tk.sizes.length, i, total = 0; tk.deltas.forEach(function (d) { total += d; });
    var stts = [A([0, 0, 0, 0]), A(u32(runs(tk.deltas).length))]; runs(tk.deltas).forEach(function (r) { stts.push(A(u32(r.c)), A(u32(r.d))); });
    var stsz = new Uint8Array(12 + 4 * n); stsz.set(u32(0), 4); stsz.set(u32(n), 8);
    for (i = 0; i < n; i++) stsz.set(u32(tk.sizes[i]), 12 + 4 * i);
    var co;
    if (big) { co = new Uint8Array(8 + 8 * n); co.set(u32(n), 4); for (i = 0; i < n; i++) { var hi = Math.floor(tk.offsets[i] / 4294967296); co.set(u32(hi), 8 + 8 * i); co.set(u32(tk.offsets[i] >>> 0), 12 + 8 * i); } }
    else { co = new Uint8Array(8 + 4 * n); co.set(u32(n), 4); for (i = 0; i < n; i++) co.set(u32(tk.offsets[i]), 8 + 4 * i); }
    var tabs = [box('stsd', [A([0, 0, 0, 0]), A(u32(1)), tk.entry]), box('stts', stts)];
    if (tk.cts) { var cr = runs(tk.cts), ct = [A([0, 0, 0, 0]), A(u32(cr.length))]; cr.forEach(function (r) { ct.push(A(u32(r.c)), A(u32(r.d))); }); tabs.push(box('ctts', ct)); }
    if (tk.sync && tk.sync.length < n) { var ss = new Uint8Array(8 + 4 * tk.sync.length); ss.set(u32(tk.sync.length), 4); tk.sync.forEach(function (x, j) { ss.set(u32(x), 8 + 4 * j); }); tabs.push(box('stss', [ss])); }
    tabs.push(box('stsc', [A([0, 0, 0, 0]), A(u32(1)), A(u32(1)), A(u32(1)), A(u32(1))]));
    tabs.push(box('stsz', [stsz]));
    tabs.push(box(big ? 'co64' : 'stco', [co]));
    var dinf = box('dinf', [box('dref', [A([0, 0, 0, 0]), A(u32(1)), box('url ', [A([0, 0, 0, 1])])])]);
    var head = tk.kind === 'vide' ? box('vmhd', [A([0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0])]) : box('smhd', [A([0, 0, 0, 0, 0, 0, 0, 0])]);
    var minf = box('minf', [head, dinf, box('stbl', tabs)]);
    var mdhd = box('mdhd', [A([0, 0, 0, 0]), A(u32(0)), A(u32(0)), A(u32(tk.tscale)), A(u32(total)), A([0x55, 0xC4, 0, 0])]);
    var hdlr = box('hdlr', [A([0, 0, 0, 0]), A(u32(0)), A(tk.kind.split('').map(function (c) { return c.charCodeAt(0); })), A(u32(0)), A(u32(0)), A(u32(0)), A([0])]);
    var tkhd = box('tkhd', [A([0, 0, 0, 3]), A(u32(0)), A(u32(0)), A(u32(tk.id)), A(u32(0)), A(u32(tk.durMs)), A(u32(0)), A(u32(0)), A([0, 0]), A([0, 0]), A(tk.kind === 'soun' ? [1, 0] : [0, 0]), A([0, 0]), A(MATRIX), A(u32((tk.w || 0) * 65536 >>> 0)), A(u32((tk.h || 0) * 65536 >>> 0))]);
    var parts = [tkhd];
    if (tk.delay) parts.push(box('edts', [box('elst', [A([0, 0, 0, 0]), A(u32(1)), A(u32(tk.durMs)), A(u32(tk.delay)), A([0, 1, 0, 0])])]));
    parts.push(box('mdia', [mdhd, hdlr, minf]));
    return box('trak', parts);
  }
  function mp4Out(tracks, payloadOrder) {
    /* payloadOrder: [{tk, i, part(Blob|Uint8Array), len}] na ordem do mdat */
    var ftyp = box('ftyp', [A([0x69, 0x73, 0x6F, 0x6D]), A(u32(512)), A([0x69, 0x73, 0x6F, 0x6D, 0x69, 0x73, 0x6F, 0x32, 0x61, 0x76, 0x63, 0x31, 0x6D, 0x70, 0x34, 0x31])]);
    var dataLen = 0; payloadOrder.forEach(function (p) { dataLen += p.len; });
    var big = ftyp.length + dataLen + 1e6 > 4294000000, durMs = 0;
    tracks.forEach(function (tk) { tk.offsets = new Array(tk.sizes.length); durMs = Math.max(durMs, tk.durMs); });
    function moov() {
      var mvhd = box('mvhd', [A([0, 0, 0, 0]), A(u32(0)), A(u32(0)), A(u32(1000)), A(u32(durMs)), A([0, 1, 0, 0]), A([1, 0]), A([0, 0]), A(u32(0)), A(u32(0)), A(MATRIX), A(new Array(24).fill(0)), A(u32(tracks.length + 1))]);
      return box('moov', [mvhd].concat(tracks.map(function (tk) { return trak(tk, big); })));
    }
    tracks.forEach(function (tk) { tk.offsets.fill(0); });
    var mlen = moov().length, mdHL = big ? 16 : 8, o = ftyp.length + mlen + mdHL;
    payloadOrder.forEach(function (p) { p.tk.offsets[p.i] = o; o += p.len; });
    var mv = moov(); if (mv.length !== mlen) throw new Error('moov mudou de tamanho');
    var mdh;
    if (big) { mdh = new Uint8Array(16); mdh.set(u32(1), 0); mdh.set([0x6D, 0x64, 0x61, 0x74], 4); mdh.set(u32(Math.floor((16 + dataLen) / 4294967296)), 8); mdh.set(u32((16 + dataLen) >>> 0), 12); }
    else { mdh = new Uint8Array(8); mdh.set(u32(8 + dataLen), 0); mdh.set([0x6D, 0x64, 0x61, 0x74], 4); }
    var parts = [ftyp, mv, mdh]; payloadOrder.forEach(function (p) { parts.push(p.part); });
    return parts;
  }
  function audioToMp4(track, frames) {
    var ae = audioEntry(track, frames), total = 0; ae.deltas.forEach(function (d) { total += d; });
    var tk = { id: 1, kind: 'soun', entry: ae.entry, tscale: ae.tscale, deltas: ae.deltas, sizes: frames.map(function (f) { return f.data.length; }), durMs: Math.round(total / ae.tscale * 1000) };
    var order = frames.map(function (f, i) { return { tk: tk, i: i, part: f.data, len: f.data.length }; });
    return new Blob(mp4Out([tk], order), { type: 'audio/mp4' });
  }
  function canRemux(info) {
    var v = info.tracks.filter(function (t) { return t.type === 1; })[0];
    return !!(v && !v.enc && v.priv && /^V_MPEG(4\/ISO\/AVC|H\/ISO\/HEVC)$/.test(v.codec));
  }
  /* troca o "envelope" .mkv por .mp4 sem reconverter (H.264/H.265 + um áudio). vframes vêm de extract(..., refs) */
  function videoToMp4(file, vtrack, vframes, atrack, aframes) {
    var n = vframes.length; if (!n) throw new Error('vídeo vazio');
    var ts = 1000, i;
    var pts = vframes.map(function (f) { return Math.round(f.t); });
    var sorted = pts.slice().sort(function (a, b) { return a - b; }), t0 = sorted[0];
    var dts = sorted.map(function (x) { return x - t0; }), p0 = pts.map(function (x) { return x - t0; });
    var delay = 0; for (i = 0; i < n; i++) delay = Math.max(delay, dts[i] - p0[i]);
    for (i = 0; i < n; i++) dts[i] -= delay;
    var deltas = new Array(n), cts = new Array(n), anyC = false;
    for (i = 0; i < n; i++) { deltas[i] = i + 1 < n ? Math.max(1, dts[i + 1] - dts[i]) : (n > 1 ? deltas[i - 1] : 40); cts[i] = p0[i] - dts[i]; if (cts[i]) anyC = true; }
    var hev = /HEVC/.test(vtrack.codec), w = vtrack.w || 1920, h = vtrack.h || 1080;
    var comp = new Array(32).fill(0);
    var ventry = box(hev ? 'hvc1' : 'avc1', [A([0, 0, 0, 0, 0, 0, 0, 1]), A(new Array(16).fill(0)), A(u16(w)), A(u16(h)), A(u32(0x00480000)), A(u32(0x00480000)), A(u32(0)), A(u16(1)), A(comp), A(u16(0x18)), A([0xFF, 0xFF]), box(hev ? 'hvcC' : 'avcC', [vtrack.priv])]);
    var vtotal = 0; deltas.forEach(function (d) { vtotal += d; });
    var sync = []; vframes.forEach(function (f, j) { if (f.k) sync.push(j + 1); }); if (!sync.length) sync.push(1);
    var vt = { id: 1, kind: 'vide', entry: ventry, tscale: ts, deltas: deltas, sizes: vframes.map(function (f) { return f.len != null ? f.len : f.data.length; }), cts: anyC ? cts : null, sync: sync, w: w, h: h, delay: delay, durMs: vtotal };
    var tracks = [vt], items = vframes.map(function (f, j) { return { tk: vt, i: j, part: f.data || file.slice(f.off, f.off + f.len), len: vt.sizes[j], at: dts[j] + delay }; });
    if (atrack && aframes && aframes.length) {
      var ae = audioEntry(atrack, aframes), atot = 0; ae.deltas.forEach(function (d) { atot += d; });
      var at = { id: 2, kind: 'soun', entry: ae.entry, tscale: ae.tscale, deltas: ae.deltas, sizes: aframes.map(function (f) { return f.len != null ? f.len : f.data.length; }), durMs: Math.round(atot / ae.tscale * 1000) };
      tracks.push(at);
      var acc = 0, a0 = aframes[0].t - t0;
      aframes.forEach(function (f, j) { items.push({ tk: at, i: j, part: f.data || file.slice(f.off, f.off + f.len), len: at.sizes[j], at: a0 + acc / ae.tscale * 1000 }); acc += ae.deltas[j]; });
      /* ordem no arquivo: por tempo, mantendo a ordem de cada faixa */
      var va = items.slice(0, n), aa = items.slice(n), merged = [], x = 0, y = 0;
      while (x < va.length || y < aa.length) { if (y >= aa.length || (x < va.length && va[x].at <= aa[y].at)) merged.push(va[x++]); else merged.push(aa[y++]); }
      items = merged;
    }
    return new Blob(mp4Out(tracks, items), { type: 'video/mp4' });
  }

  function aacAdts() { /* reservado */ }

  /* legenda .ass completa (com estilos, posições, cores) a partir da faixa do .mkv */
  function assTime(ms) { ms = Math.max(0, Math.round(ms / 10)); var cs = ms % 100, s = Math.floor(ms / 100), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + '.' + (cs < 10 ? '0' : '') + cs; }
  function subToAss(track, frames) {
    if (!/^S_TEXT\/(ASS|SSA)$/.test(track.codec) || !track.priv) return null;
    var head = utf8(track.priv).replace(/\r\n/g, '\n').replace(/\s+$/, '');
    if (!/\[Events\]/i.test(head)) head += '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text';
    var lines = [];
    frames.forEach(function (f) {
      var txt = utf8(f.data), p = txt.split(',');
      if (p.length < 9) return;
      var rest = p.slice(1, 8).join(','), text = p.slice(8).join(',');
      var cols = rest.split(','); // Layer,Style,Name,MarginL,MarginR,MarginV,Effect
      lines.push('Dialogue: ' + cols[0] + ',' + assTime(f.t) + ',' + assTime(f.t + (f.d || 2000)) + ',' + cols.slice(1).join(',') + ',' + text.replace(/\r?\n/g, '\\N'));
    });
    return head + '\n' + lines.join('\n') + '\n';
  }
  function isFont(a) { return /font|truetype|opentype|sfnt/i.test(a.mime) || /\.(ttf|otf|ttc|woff2?)$/i.test(a.name); }

  /* ---------- H.265 -> H.264 no próprio navegador (WebCodecs, usa a placa de vídeo) ---------- */
  function hevcCodec(h) {
    if (!h || h.length < 13) return 'hvc1.1.6.L120.90';
    var sp = h[1] >> 6, tier = (h[1] >> 5) & 1, prof = h[1] & 31;
    var compat = ((h[2] << 24) | (h[3] << 16) | (h[4] << 8) | h[5]) >>> 0, rev = 0;
    for (var i = 0; i < 32; i++) { rev = (rev << 1) | ((compat >>> i) & 1); } rev = rev >>> 0;
    var cons = [], k; for (k = 6; k < 12; k++) cons.push(h[k]);
    while (cons.length && cons[cons.length - 1] === 0) cons.pop();
    return 'hvc1.' + ['', 'A', 'B', 'C'][sp] + prof + '.' + rev.toString(16).toUpperCase() + '.' + (tier ? 'H' : 'L') + h[12] + (cons.length ? '.' + cons.map(function (b) { return b.toString(16).toUpperCase(); }).join('.') : '');
  }
  function decCodecOf(t) {
    if (/HEVC/.test(t.codec)) return hevcCodec(t.priv);
    if (/AVC/.test(t.codec) && t.priv && t.priv.length > 3) return 'avc1.' + [t.priv[1], t.priv[2], t.priv[3]].map(function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
    return null;
  }
  async function canTranscode(vtrack) {
    if (typeof VideoDecoder === 'undefined' || typeof VideoEncoder === 'undefined') return false;
    var dc = decCodecOf(vtrack); if (!dc) return false;
    try {
      var d = await VideoDecoder.isConfigSupported({ codec: dc, description: vtrack.priv, codedWidth: vtrack.w || 1920, codedHeight: vtrack.h || 1080 });
      if (!d.supported) return false;
      var c = encCfg(vtrack.w || 1920, vtrack.h || 1080, 24), e = await VideoEncoder.isConfigSupported(c);
      if (!e.supported) { c.hardwareAcceleration = 'no-preference'; e = await VideoEncoder.isConfigSupported(c); }
      return !!e.supported;
    } catch (e) { return false; }
  }
  function encCfg(w, h, fps) {
    var px = w * h, br = Math.round(Math.min(12e6, Math.max(1.5e6, px * fps * 0.11)));
    return { codec: px > 1920 * 1088 ? 'avc1.640033' : 'avc1.640028', width: w, height: h, bitrate: br, framerate: fps, avc: { format: 'avc' }, latencyMode: 'quality', hardwareAcceleration: 'prefer-hardware' };
  }
  /* vframes: saída de extract(..., refs) (só posições no arquivo). Devolve { track, frames } prontos pro videoToMp4 */
  async function transcodeToAvc(file, vtrack, vframes, onProgress, shouldCancel) {
    var w = vtrack.w || 1920, h = vtrack.h || 1080, n = vframes.length;
    var ts = vframes.map(function (f) { return f.t; }).slice().sort(function (a, b) { return a - b; });
    var fps = 24; if (n > 10) { var span = ts[Math.min(n - 1, 240)] - ts[0], c = Math.min(n - 1, 240); if (span > 0) fps = Math.round(c / span * 1000 * 1000) / 1000; }
    var gop = Math.max(12, Math.round(fps * 2));
    var out = [], avcC = null, err = null, enc, dec, encoded = 0, decoded = 0, canvas = null, cx = null, useCanvas = false;
    var cfg = encCfg(w, h, fps);
    enc = new VideoEncoder({
      output: function (chunk, meta) {
        if (meta && meta.decoderConfig && meta.decoderConfig.description && !avcC) avcC = new Uint8Array(meta.decoderConfig.description instanceof ArrayBuffer ? meta.decoderConfig.description : meta.decoderConfig.description.buffer.slice(meta.decoderConfig.description.byteOffset, meta.decoderConfig.description.byteOffset + meta.decoderConfig.description.byteLength));
        var b = new Uint8Array(chunk.byteLength); chunk.copyTo(b);
        out.push({ t: chunk.timestamp / 1000, k: chunk.type === 'key', data: b }); encoded++;
      },
      error: function (e) { err = err || e; }
    });
    var sup = await VideoEncoder.isConfigSupported(cfg); if (!sup.supported) { cfg.hardwareAcceleration = 'no-preference'; }
    enc.configure(cfg);
    dec = new VideoDecoder({
      output: function (frame) {
        try {
          var kf = decoded % gop === 0, fr = frame;
          if (useCanvas || /10|12|16/.test(frame.format || '')) {
            useCanvas = true;
            if (!canvas) { canvas = new OffscreenCanvas(w, h); cx = canvas.getContext('2d'); }
            cx.drawImage(frame, 0, 0, w, h);
            fr = new VideoFrame(canvas, { timestamp: frame.timestamp, duration: frame.duration || undefined });
            frame.close();
          }
          enc.encode(fr, { keyFrame: kf }); fr.close();
        } catch (e) { err = err || e; try { frame.close(); } catch (_) {} }
        decoded++;
      },
      error: function (e) { err = err || e; }
    });
    var dcfg = { codec: decCodecOf(vtrack), description: vtrack.priv, codedWidth: w, codedHeight: h, hardwareAcceleration: 'prefer-hardware' };
    if (!(await VideoDecoder.isConfigSupported(dcfg)).supported) delete dcfg.hardwareAcceleration;
    dec.configure(dcfg);
    var bufOff = 0, buf = new Uint8Array(0), lastP = -1;
    function wait() { return new Promise(function (r) { setTimeout(r, 4); }); }
    for (var i = 0; i < n; i++) {
      if (err) throw err;
      if (shouldCancel && shouldCancel()) throw new Error('cancelado');
      var f = vframes[i];
      if (f.off < bufOff || f.off + f.len > bufOff + buf.length) { bufOff = f.off; buf = new Uint8Array(await file.slice(f.off, f.off + Math.max(f.len, 24 * 1048576)).arrayBuffer()); }
      var data = buf.subarray(f.off - bufOff, f.off - bufOff + f.len);
      while (dec.decodeQueueSize > 12 || enc.encodeQueueSize > 8) { await wait(); if (err) throw err; }
      dec.decode(new EncodedVideoChunk({ type: (i === 0 || f.k) ? 'key' : 'delta', timestamp: Math.round(f.t * 1000), data: data }));
      var p = Math.floor(decoded / n * 100);
      if (onProgress && p !== lastP) { lastP = p; onProgress(decoded / n); }
    }
    await dec.flush(); if (err) throw err;
    await enc.flush(); if (err) throw err;
    dec.close(); enc.close();
    if (!out.length || !avcC) throw new Error('a conversão não gerou vídeo');
    var nt = { num: vtrack.num, type: 1, codec: 'V_MPEG4/ISO/AVC', priv: avcC, w: w, h: h };
    return { track: nt, frames: out, fps: fps };
  }

  root.MKV = { transcodeToAvc: transcodeToAvc, canTranscode: canTranscode, subToAss: subToAss, isFont: isFont, probe: probe, extract: extract, subToCues: subToCues, audioToMp4: audioToMp4, videoToMp4: videoToMp4, canRemux: canRemux, isTextSub: isTextSub, supportedAudio: supportedAudio, ID: ID };
})(typeof window !== 'undefined' ? window : globalThis);
