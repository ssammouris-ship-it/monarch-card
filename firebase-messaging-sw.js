importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBz20MLbmsCYPJRBRMDImTZVohtomTLHe8",
  authDomain: "anime-card-legends.firebaseapp.com",
  databaseURL: "https://anime-card-legends-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "anime-card-legends",
  storageBucket: "anime-card-legends.firebasestorage.app",
  messagingSenderId: "77329236652",
  appId: "1:77329236652:web:d7ec1e25db344c08995509"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notif = payload?.notification || {};
  const data = payload?.data || {};
  const title = notif.title || data.title || "Anime Card Legends";
  const body = notif.body || data.body || "لديك إشعار جديد في اللعبة!";
  const kind = data.kind || "challenge";
  return self.registration.showNotification(title, {
    body,
    icon: notif.icon || "./icon.png",
    badge: "./icon.png",
    tag: data.tag || `monarch_fcm_${kind}_${Date.now()}`,
    renotify: true,
    vibrate: [180, 70, 180],
    data: { ...data, kind }
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetData = event.notification?.data || {};
  const qs = new URLSearchParams();
  qs.set("autostart", "1");
  qs.set("notif_kind", String(targetData.kind || "challenge"));
  if (targetData.peerUid) qs.set("peerUid", String(targetData.peerUid));
  if (targetData.peerName) qs.set("peerName", String(targetData.peerName));
  if (targetData.peerAvatar) qs.set("peerAvatar", String(targetData.peerAvatar));
  if (targetData.roomCode) qs.set("roomCode", String(targetData.roomCode));
  const targetUrl = `./?${qs.toString()}`;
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
