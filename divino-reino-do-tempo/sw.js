/* Divino Reino do Tempo — service worker mínimo: deixa instalar como app.
   Páginas sempre vêm da internet (nada de versão velha presa); só os ícones ficam guardados. */
const CACHE = 'divino-v1';
const ICONS = ['estrela-32.png', 'estrela-192.png', 'estrela-512.png', 'app-192-maskable.png', 'app-512-maskable.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ICONS)).catch(() => {})); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; /* vídeos (R2), Supabase, YouTube: direto, sem passar por aqui */
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, { cache: 'no-cache' }).catch(() => new Response('<meta charset="utf-8"><body style="background:#0a0820;color:#f4d58d;font-family:sans-serif;display:grid;place-items:center;height:100vh;text-align:center"><div>✦<br>Sem internet.<br>Conecte e abra de novo.</div></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
    return;
  }
  if (ICONS.some((i) => u.pathname.endsWith('/' + i))) e.respondWith(caches.match(r, { ignoreSearch: true }).then((m) => m || fetch(r)));
});
