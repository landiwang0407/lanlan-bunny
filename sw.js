const name = "lanlan-machine-1.0.1";
const assets = [
  "./",
  "index.html",
  "style.css",
  "game.js",
  "physics.mjs",
  "art.js",
  "cabinet.js",
  "lounge.js",
  "confetti.js",
  "session.js",
  "settings.js",
  "media.js",
  "three.js",
  "cannon.mjs",
  "lanlan.glb",
  "icon.svg",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "manifest.webmanifest",
  "album.webp",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) => c.addAll(assets))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("lanlan-machine-") && k !== name)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(name)
        .then(
          async (c) =>
            (await c.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    );
});
