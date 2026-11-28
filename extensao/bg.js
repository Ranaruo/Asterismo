/* Sala Estelar – liga a aba da Sala com a aba do vídeo */
var S = chrome.storage.session;
function get() { return S.get({ target: null, salas: [] }); }
function sendTo(tab, msg) { try { chrome.tabs.sendMessage(tab, msg).catch(function () {}); } catch (e) {} }
chrome.runtime.onMessage.addListener(function (m, sender) {
  var tab = sender.tab && sender.tab.id;
  if (tab == null) return;
  get().then(function (st) {
    var salas = st.salas.filter(function (x) { return x !== tab; });
    if (m.k === 'sala') { salas.push(tab); S.set({ salas: salas }); if (st.target === tab) S.set({ target: null }); return; }
    if (m.k === 'active') { if (st.salas.indexOf(tab) < 0) S.set({ target: tab }); return; }
    if (m.k === 'status') {
      if (tab !== st.target) return;
      st.salas.forEach(function (s) { sendTo(s, { k: 'status', t: m.t, d: m.d, paused: m.paused, title: m.title }); });
      return;
    }
    if (m.k === 'cmd') {
      var go = function (t) {
        if (t == null) { sendTo(tab, { k: 'status', none: true }); return; }
        sendTo(t, { k: 'cmd', cmd: m.cmd, t: m.t });
      };
      if (st.target != null) { chrome.tabs.get(st.target).then(function () { go(st.target); }, function () { S.set({ target: null }); pick(); }); }
      else pick();
      function pick() {
        chrome.tabs.query({ audible: true }).then(function (ts) {
          var t = ts.filter(function (x) { return st.salas.indexOf(x.id) < 0; })[0];
          if (t) S.set({ target: t.id });
          go(t ? t.id : null);
        });
      }
    }
  });
});
chrome.tabs.onRemoved.addListener(function (tab) {
  get().then(function (st) { S.set({ target: st.target === tab ? null : st.target, salas: st.salas.filter(function (x) { return x !== tab; }) }); });
});
