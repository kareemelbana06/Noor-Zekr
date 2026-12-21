/* Offline application shell. Audio recordings and external links require a connection. */
const PREFIX = "noor-offline-";
const PAGES = ["/", "/quran", "/adhkar", "/duas", "/guide"];
const STATIC = [
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/favicon.png",
  "/arabesque.svg",
  "/mosque-night.svg",
  "/fonts/AmiriQuran-Regular.ttf",
  "/fonts/NotoSansArabic.ttf",
  "/fonts/ElMessiri.ttf",
];
const version = new URL(self.location.href).searchParams.get("v") || "local";
const cacheName = PREFIX + version;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const response = await fetch("/offline-assets.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Offline asset list unavailable");
      const manifest = await response.json();
      const cache = await caches.open(cacheName);
      await cache.addAll([...PAGES, ...STATIC, ...manifest.files]);
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await Promise.all(
        (await caches.keys())
          .filter((key) => key.startsWith(PREFIX) && key !== cacheName)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(cacheName);
        try {
          return await fetch(request);
        } catch {
          return (await cache.match(url.pathname)) || (await cache.match("/")) || Response.error();
        }
      })(),
    );
    return;
  }
  event.respondWith(
    (async () => {
      const cached = await (await caches.open(cacheName)).match(request);
      return cached || fetch(request);
    })(),
  );
});
