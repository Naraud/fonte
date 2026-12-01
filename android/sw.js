/* FONTE : marche hors connexion. Réponse depuis le cache, mise à jour en arrière-plan. */
const P = 'fonte-android-v';
const C = P + '10';
const CORE = ["./", "./index.html", "../anim.js", "./manifest.webmanifest", "../icons/icon-192.png", "../icons/icon-512.png", "../icons/icon-32.png"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(P) && k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === location.origin;
  if (!same && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r, { ignoreSearch: same });
    const net = fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone());
      return res;
    }).catch(() => hit || (r.mode === 'navigate' ? c.match('./index.html') : undefined));
    return hit || net;
  }));
});
