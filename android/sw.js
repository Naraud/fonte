/* FONTE : marche hors connexion.
   Page : réseau d’abord (3 s max), sinon la copie gardée. Fichiers : copie gardée, mise à jour en arrière-plan.
   Polices Google : copie gardée si elle existe, jamais bloquantes. */
const P = 'fonte-android-v';
const C = P + '14';
const CORE = ["./", "./index.html", "../anim.js", "./manifest.webmanifest", "../icons/icon-192.png", "../icons/icon-512.png", "../icons/icon-32.png"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(P) && k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const keep = (c, r, res) => { if (res && res.ok && !res.redirected) c.put(r, res.clone()).catch(() => {}); return res; };
const late = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(() => ok(null), ms))]);

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === location.origin;
  if (r.mode === 'navigate') {
    if (!same) return;
    e.respondWith(caches.open(C).then(async c => {
      const net = fetch(r).then(res => keep(c, r, res));
      const res = await late(net.catch(() => null), 3000);
      if (res) return res;
      return (await c.match(r, { ignoreSearch: true })) || (await c.match('./index.html')) || (await c.match('./')) || net;
    }));
    return;
  }
  if (!same && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r, { ignoreSearch: same });
    const net = fetch(r).then(res => {
      if (res && (res.ok || (!same && res.type === 'opaque'))) c.put(r, res.clone()).catch(() => {});
      return res;
    });
    if (hit) { net.catch(() => {}); return hit; }
    return net.catch(() => Response.error());
  }));
});
