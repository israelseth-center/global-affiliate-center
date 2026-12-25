const CACHE = 'gac-vip-v13';
const ASSETS = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'products.html',
  'orders.html',
  'affiliate.html',
  'register.html',
  'support.html'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  // Ne jamais mettre en cache l'authentification Supabase ou les pages admin protégées
  if (
    e.request.method !== 'GET' ||
    url.includes('supabase.co') ||
    url.includes('esm.sh') ||
    url.includes('github-guard.js') ||
    url.includes('admin.html') ||
    url.includes('director.html') ||
    url.includes('dashboard_v7.html') ||
    url.includes('settings_v7.html') ||
    url.includes('management.html') ||
    url.includes('maintenance.html') ||
    url.includes('exports.html') ||
    url.includes('reports.html') ||
    url.includes('production')
  ) {
    return;
  }

  // Réseau en priorité pour toujours afficher la dernière version du site, puis cache hors-ligne
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
