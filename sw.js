// GnumnerAI: lets the site be installed as an app. Pages always come from the network when online
// (so every update is seen at once); the last copy is shown only when the phone is offline.
const CACHE = "gnumnerai-v2";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("/config.js")) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === "basic") { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || (r.mode === "navigate" ? caches.match("/account.html") : undefined)).then(m => m || Response.error())));
});

// Phone notifications: the daily alert arrives as {title, body, url, tag}; tapping it opens that page.
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "GnumnerAI", {
    body: d.body || "", tag: d.tag || "gnumnerai", icon: "/icon-192.png", badge: "/icon-192.png", data: { url: d.url || "/account.html" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/account.html";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.startsWith(self.location.origin) && "focus" in w) { w.navigate(url).catch(() => {}); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});
