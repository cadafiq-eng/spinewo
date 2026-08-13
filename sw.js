const CACHE_NAME = "rutinas-combinadas-pwa-v3-20260813c";

const APP_SHELL = [
  "./",
  "./rutinas-combinadas-v3.html",
  "./rutinas-combinadas-v3.html?v=20260813c",
  "./manifest.webmanifest",
  "./manifest.webmanifest?v=20260813c",
  "./assets/app-icon.svg",
  "./assets/app-icon-192.png",
  "./assets/app-icon-512.png",
  "./assets/apple-touch-icon.png",
  "./assets/neck-demos-v1.png",
  "./assets/upper-demos-v1.png",
  "./assets/lower-demos-v1.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          const url = new URL(request.url);
          const shouldCache = url.origin === self.location.origin && !url.pathname.includes("/Videos/");
          if (shouldCache && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match("./rutinas-combinadas-v3.html"));
    })
  );
});
