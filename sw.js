/* Gatex — service worker "network-first" com precache completo:
   na primeira abertura guarda TODOS os arquivos locais (página, estilos,
   jogos, manifest, ícones e fontes), então depois o Gatex abre e joga
   sem internet. Com internet, sempre busca a versão nova primeiro,
   para a Mariah nunca ficar presa numa versão velha (lição do Studia). */
const CACHE = "gatex-v47";
const CORE = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "fonts/baloo2-latin.woff2",
  "fonts/baloo2-latin-ext.woff2",
  "fonts/nunito-latin.woff2",
  "fonts/nunito-latin-ext.woff2",
  "img/diff1-a.jpg",
  "img/diff1-b.jpg",
  "img/diff2-a.jpg",
  "img/diff2-b.jpg",
  "img/diff3-a.jpg",
  "img/diff3-b.jpg",
  "img/diff4-a.jpg",
  "img/diff4-b.jpg",
  "img/diff5-a.jpg",
  "img/diff5-b.jpg",
  "img/diff6-a.jpg",
  "img/diff6-b.jpg",
  "img/diff7-a.jpg",
  "img/diff7-b.jpg",
  "img/diff8-a.jpg",
  "img/diff8-b.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html"))
      )
  );
});
