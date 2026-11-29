/* Divino Reino do Tempo — service worker: deixa instalar como app e carrega rápido em internet lenta.
   Páginas (HTML) sempre vêm da internet (nada de versão velha presa).
   Arquivos fixos (scripts, estilos, ícones, motor de legenda) ficam guardados e são atualizados em segundo plano. */
const CACHE = 'divino-v3';
const ICONS = ['estrela-32.png', 'estrela-192.png', 'estrela-512.png', 'app-192-maskable.png', 'app-512-maskable.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ICONS)).catch(() => {})); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
const OFFLINE = '<meta charset="utf-8"><body style="background:#0a0820;color:#f4d58d;font-family:sans-serif;display:grid;place-items:center;height:100vh;text-align:center"><div>✦<br>Sem internet.<br>Conecte e abra de novo.</div></body>';
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; /* vídeos (R2), Supabase, YouTube: direto */
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, { cache: 'no-cache' }).catch(() => new Response(OFFLINE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
    return;
  }
  if (/config\.js$/.test(u.pathname)) return;
  if (/\.(js|mjs|css|png|woff2|wasm|svg|webmanifest)$/.test(u.pathname)) {
    /* guarda e devolve na hora; busca a versão nova por trás pra próxima visita */
    e.respondWith(caches.open(CACHE).then((c) => c.match(r).then((hit) => {
      const net = fetch(r, { cache: 'no-cache' }).then((res) => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
  }
});
