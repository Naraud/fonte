/* FONTE : marche hors connexion.
   Page : réseau d’abord (3 s max), sinon la copie gardée. Fichiers : copie gardée, mise à jour en arrière-plan.
   Polices Google : copie gardée si elle existe, jamais bloquantes. */
const P = 'fonte-android-v';
const C = P + '39';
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

/* Repos : notification quand l’appli est en arrière-plan ou l’écran verrouillé.
   live (Android) : temps restant mis à jour toutes les 5 s, puis alerte à la fin.
   sinon (iPhone) : une seule notification avec l’heure de reprise ; l’alerte de fin arrive si iOS laisse tourner FONTE. */
const ICON = '../icons/icon-192.png';
let RG = 0;
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const hhmm = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const wait = ms => new Promise(ok => setTimeout(ok, ms));
const restClear = () => self.registration.getNotifications({ tag: 'fonte-rest' }).then(ns => ns.forEach(n => n.close())).catch(() => {});
async function restLoop(g, d) {
  const o = { tag: 'fonte-rest', icon: ICON, data: { rest: 1 } };
  const nx = d.next ? 'Prochaine : ' + d.next : '';
  while (g === RG) {
    const left = d.end - Date.now();
    if (left <= 400) break;
    if (d.live) await self.registration.showNotification('Repos · ' + mmss(left) + ' restant', { ...o, body: ['Reprends à ' + hhmm(d.end), nx].filter(Boolean).join('\n'), silent: true, renotify: false });
    else await self.registration.showNotification('Repos · reprends à ' + hhmm(d.end), { ...o, body: nx || 'Touche pour revenir à ta séance', silent: true });
    await wait(d.live ? (left % 5000 || 5000) : left);
    if (!d.live) break;
  }
  if (g !== RG) return;
  await self.registration.showNotification('C’est reparti ! 💪', { ...o, body: d.next || 'Repos terminé', silent: false, renotify: true, vibrate: [220, 100, 220, 100, 320] });
}
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.t === 'rest' && d.end > Date.now()) { const g = ++RG; e.waitUntil(restLoop(g, d).catch(() => {})); }
  else if (d.t === 'rest-clear') { RG++; e.waitUntil(restClear()); }
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
