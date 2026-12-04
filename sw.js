const CACHE = "masterplan-v137";
const SHELL = ["./", "./index.html", "./app.js", "./icons.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Dane z chmury (Supabase) i inne API NIGDY z pamięci podręcznej — stara odpowiedź cofała odhaczone serie (28.11.2026).
  if (url.origin !== location.origin && !/(^|\.)esm\.sh$|fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  // index.html, app.js, sw.js: najpierw sieć (nowa wersja od razu), offline → pamięć
  // 03.12.2026: sieć, ale maks. 1,5 s czekania — potem wersja z pamięci (sieć i tak odświeża ją w tle na następny start)
  if (e.request.mode === "navigate" || (url.origin === location.origin && /(\/|index\.html|app\.js|icons\.js|sw\.js)$/.test(url.pathname))) {
    const req = e.request;
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fin = r => { if (!done && r) { done = true; resolve(r); } };
      const fallback = () => caches.match(req).then(r => r || caches.match("./index.html"));
      fetch(req, { cache: "no-store" }).then(res => {
        if (res && res.status === 200) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); fin(res); }
        else fallback().then(r => fin(r || res));
      }).catch(() => fallback().then(r => fin(r || Response.error())));
      setTimeout(() => { if (!done) caches.match(req).then(r => { if (r) fin(r); }); }, 1500);
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(cache =>
    cache.match(e.request).then(cached => {
      const net = fetch(e.request).then(res => { if (res && res.status === 200) cache.put(e.request, res.clone()); return res; }).catch(() => cached);
      return cached || net;
    })
  ));
});

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { try { d = { body: e.data.text() }; } catch (e2) {} }
  const title = d.title || "MasterPlan";
  const body = d.body || "Otwórz plan dnia.";
  e.waitUntil(self.registration.showNotification(title, {
    body, icon: "./icon-192.png", badge: "./icon-192.png", tag: d.tag || "mp-push", renotify: true,
    data: { url: d.url || "./" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if ("focus" in c) { try { c.postMessage({ type: "open-url", url }); } catch (er) {} return c.focus(); } }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  })());
});
