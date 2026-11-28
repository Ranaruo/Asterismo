/* Sala Estelar – roda em todas as páginas.
   Na Sala: faz a ponte com a extensão. Nas outras: controla o vídeo quando a Sala pedir. */
(function () {
  var isSala = window === window.top && document.documentElement.getAttribute('data-sala') === '1';
  function send(m) { try { chrome.runtime.sendMessage(m).catch(function () {}); } catch (e) {} }
  if (isSala) {
    send({ k: 'sala' });
    window.addEventListener('message', function (e) {
      if (e.source !== window || !e.data || !e.data.salaExt) return;
      var d = e.data;
      if (d.salaExt === 'ping') window.postMessage({ salaExt: 'pong', v: 1 }, '*');
      else if (d.salaExt === 'cmd') send({ k: 'cmd', cmd: d.cmd, t: d.t });
    });
    chrome.runtime.onMessage.addListener(function (m) {
      if (m.k === 'status') window.postMessage({ salaExt: 'status', t: m.t, d: m.d, paused: m.paused, title: m.title, none: m.none }, '*');
    });
    window.postMessage({ salaExt: 'pong', v: 1 }, '*');
    return;
  }
  function vids() {
    var out = [].slice.call(document.querySelectorAll('video'));
    return out.filter(function (v) { return v.readyState > 0 || v.currentSrc; });
  }
  function main() {
    var best = null, ba = 0;
    vids().forEach(function (v) {
      var r = v.getBoundingClientRect(), a = r.width * r.height;
      if (!v.paused) a += 1e9;
      if (a > ba) { ba = a; best = v; }
    });
    return best;
  }
  ['play', 'playing'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.target && e.target.tagName === 'VIDEO') send({ k: 'active' }); }, true);
  });
  var lastSig = '';
  setInterval(function () {
    var v = main();
    if (!v || !(v.duration > 0)) return;
    var sig = Math.floor(v.currentTime) + ':' + v.paused;
    if (sig === lastSig && v.paused) return;
    lastSig = sig;
    send({ k: 'status', t: v.currentTime, d: isFinite(v.duration) ? v.duration : 0, paused: v.paused, title: (window === window.top ? document.title : '') });
  }, 1000);
  chrome.runtime.onMessage.addListener(function (m) {
    if (m.k !== 'cmd') return;
    var v = main();
    if (!v) return;
    try {
      if (m.cmd === 'play') { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (m.cmd === 'pause') v.pause();
      else if (m.cmd === 'toggle') { if (v.paused) v.play(); else v.pause(); }
      else if (m.cmd === 'seek' && isFinite(m.t)) v.currentTime = Math.max(0, m.t);
    } catch (e) {}
  });
})();
