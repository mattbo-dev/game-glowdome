/* Lets Glowdome open without internet, once it has been opened with it. Only used on the game's own site (dist\github), not on claude.ai.
   The newest version always comes first. If the network gives no answer within four seconds, or there is none, the copy from last time opens instead. */
const BOX = 'glowdome', FILES = ['./', 'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, page = q.mode === 'navigate'; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  const net = fetch(q), kept = () => caches.match(page ? './' : q, { ignoreSearch: true });
  // Kept for next time, even if this answer comes too late for now
  e.waitUntil(net.then(r => { if (!r.ok) return; const k = r.clone(); return caches.open(BOX).then(c => c.put(page ? './' : q, k)); }).catch(() => { }));
  e.respondWith(new Promise((yes, no) => { const slow = setTimeout(() => kept().then(r => { if (r) yes(r); }), 4000); net.then(r => { clearTimeout(slow); yes(r); }, x => { clearTimeout(slow); kept().then(r => r ? yes(r) : no(x)); }); }));
});
