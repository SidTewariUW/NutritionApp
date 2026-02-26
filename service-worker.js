const VERSION = "2026-02-26-ops-v3";
const STATIC_CACHE = `go-macro-static-${VERSION}`;
const HTML_CACHE = `go-macro-html-${VERSION}`;

const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/pages/checkin.html",
  "/pages/shuffle.html",
  "/pages/habit.html",
  "/pages/scanner.html",
  "/pages/nudges.html",
  "/pages/planner.html",
  "/styles/base.css",
  "/styles/layout.css",
  "/styles/components.css",
  "/scripts/common-page.js",
  "/scripts/core.js",
  "/scripts/data.js",
  "/scripts/storage.js",
  "/scripts/dashboard.js",
  "/scripts/checkin-page.js",
  "/scripts/shuffle-page.js",
  "/scripts/habit-page.js",
  "/scripts/scanner-page.js",
  "/scripts/nudges-page.js",
  "/scripts/planner-page.js",
  "/manifest.webmanifest",
  "/assets/icons/icon-192.svg",
  "/assets/icons/icon-512.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE && key !== HTML_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

async function networkFirstNavigation(request) {
  const cache = await caches.open(HTML_CACHE);
  try {
    const network = await fetch(request);
    cache.put(request, network.clone());
    return network;
  } catch {
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
    return caches.match("/index.html");
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  const fetchPromise = fetch(request)
    .then((response) => {
      cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  return cached || fetchPromise || new Response("Offline", { status: 503 });
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (event.request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(event.request));
    return;
  }

  if (
    url.pathname.startsWith("/styles/") ||
    url.pathname.startsWith("/scripts/") ||
    url.pathname.startsWith("/assets/") ||
    url.pathname.endsWith(".webmanifest")
  ) {
    event.respondWith(staleWhileRevalidate(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
