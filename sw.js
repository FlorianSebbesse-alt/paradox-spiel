// Erzeugt von bau-offline.js. Legt das Spiel beim ersten Besuch ganz auf dem Gerät ab. Bei jedem Öffnen fragt es zuerst nach der neuesten Fassung;
// antwortet das Netz nicht schnell genug oder kommt etwas Halbes an, startet sofort die gespeicherte.
const FACH = 'paradox-50d665142c', TEILE = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const hol = async (u, ms) => { const a = new AbortController(), t = setTimeout(() => a.abort(), ms); try { const r = await fetch(u, { cache: 'no-store', signal: a.signal }); return r.ok ? await r.text() : ''; } finally { clearTimeout(t); } };
const nummer = (t, m) => (m.exec(t) || [])[1];
async function seite(q) {
  const c = await caches.open(FACH), da = await c.match('./'); if (!da) return fetch(q); if (navigator.onLine === false) return da;
  try {
    const v = nummer(await hol('sw.js', 1500), /paradox-(\w+)/), M = /PARADOX_FASSUNG = '(\w+)'/; if (!v || v === nummer(await da.clone().text(), M)) return da;
    const h = await hol('index.html?fassung=' + v, 3500); if (nummer(h, M) !== v || !h.trimEnd().endsWith('</html>')) return da;
    const neu = () => new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8' } }); await c.put('./', neu()); return neu();
  } catch { return da; }
}
self.addEventListener('install', e => e.waitUntil(caches.open(FACH).then(c => c.addAll(TEILE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('paradox-') && k !== FACH).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(e.request.mode === 'navigate' ? seite(e.request) : caches.open(FACH).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
