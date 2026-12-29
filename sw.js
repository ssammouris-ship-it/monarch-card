const CACHE_NAME = "anime-card-legends-v2026-9";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_) {
    try {
      payload = { body: event.data ? event.data.text() : "" };
    } catch (_) {}
  }
  const notif = payload?.notification || payload || {};
  const data = payload?.data || notif.data || {};
  const title = notif.title || data.title || "Anime Card Legends";
  const body = notif.body || data.body || "لديك إشعار جديد في اللعبة!";
  const kind = data.kind || "challenge";
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: notif.icon || "./icon.png",
      badge: "./icon.png",
      tag: data.tag || `monarch_push_${kind}_${Date.now()}`,
      renotify: true,
      vibrate: [180, 70, 180],
      data: { ...data, kind }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetData = event.notification?.data || {};
  const extraQs = new URLSearchParams();
  if (targetData.peerUid) extraQs.set("peerUid", String(targetData.peerUid));
  if (targetData.peerName) extraQs.set("peerName", String(targetData.peerName));
  if (targetData.peerAvatar) extraQs.set("peerAvatar", String(targetData.peerAvatar));
  if (targetData.roomCode) extraQs.set("roomCode", String(targetData.roomCode));
  const extraStr = extraQs.toString();
  const targetUrl = `./?autostart=1&notif_kind=${encodeURIComponent(targetData.kind || "challenge")}${extraStr ? "&" + extraStr : ""}`;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientsList) => {
      for (const client of clientsList) {
        if ("focus" in client) {
          client.focus();
          try {
            client.postMessage({ type: "MONARCH_NOTIF_CLICK", data: targetData });
          } catch (_) {}
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isCodeOrDoc =
    req.mode === "navigate" ||
    /\.(html|js|css|json)(\?.*)?$/i.test(url.pathname);

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => {
            if (cached) return cached;
            if (req.mode === "navigate") {
              return caches.match("./index.html").then((idx) => idx || new Response("", { status: 503, statusText: "Offline" }));
            }
            return new Response("", { status: 504, statusText: "Offline" });
          })
        )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => new Response("", { status: 504, statusText: "Offline" }));
    })
  );
});
