// Change the version when you change the files, so old copies are removed.
const CACHE_NAME = "notes-v1";

// All paths are relative to this file, so it works inside /notes/.
const FILES = [
  "./",
  "index.html",
  "style.css",
  "script.js",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
];

// Install: save the page files.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

// Activate: delete old caches.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch: network first, saved copy when the network fails.
self.addEventListener("fetch", (event) => {
  const request = event.request;

  // Ignore anything that is not GET.
  if (request.method !== "GET") return;

  // Ignore other websites.
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const saved = await caches.match(request, { ignoreSearch: true });
        if (saved) return saved;
        if (request.mode === "navigate") {
          return caches.match("index.html");
        }
        return Response.error();
      })
  );
});
