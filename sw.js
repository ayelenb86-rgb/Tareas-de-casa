// Service worker mínimo para que sea instalable como app.
// Cachea el "shell" (la interfaz). Los datos siempre van en vivo a Supabase.
const CACHE = 'tareas-casa-v1';
const SHELL = ['./', './index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Nunca cachear Supabase ni las fuentes: siempre red.
  if (url.hostname.includes('supabase') || url.hostname.includes('gstatic') || url.hostname.includes('googleapis')) return;
  // Para la interfaz: red primero, y si no hay, lo cacheado.
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(()=>{});
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html')))
  );
});
