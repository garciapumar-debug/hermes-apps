/* Finanzas · caché offline. Lo reescribe app_publica.py en cada publicación. */
const CACHE = "app_finanzas-37f3ff5f13";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-96.png", "./icon-144.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const esHTML = e.request.mode === "navigate" || (e.request.headers.get("accept") || "").includes("text/html")
    || e.request.url.indexOf("index.html") !== -1;
  const esDatos = e.request.url.indexOf("datos.json") !== -1;
  if (esHTML || esDatos) {
    /* red primero: una versión nueva entra a la primera; sin red, la copia guardada */
    e.respondWith(
      /* red primero, SIN caché HTTP: GitHub sirve el HTML con max-age y si no, la versión nueva
         tarda hasta 10 min en entrar aunque el service worker pida a la red */
      fetch(e.request, { cache: "no-store" }).then((resp) => {
        const copia = resp.clone();
        caches.open(CACHE).then((c) => c.put("./index.html", copia));
        return resp;
      }).catch(() => caches.match("./index.html"))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) =>
      hit || fetch(e.request).then((resp) => {
        const copia = resp.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
        return resp;
      }).catch(() => caches.match("./index.html"))
    )
  );
});
