/* Rose Signals — v40: минимален service worker, за да може сайтът да се инсталира като приложение.
   Първо мрежата (винаги най-новата версия), кешът е само резерва без интернет.
   Не пипа заявките към други сайтове (CoinGecko, Coinbase, Telegram…). */
const C = "rs-v40";
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(["./", "./icon-192.png"])).catch(() => {}));
});
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === "basic") { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || (r.mode === "navigate" ? caches.match("./") : undefined))));
});
