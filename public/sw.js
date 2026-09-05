// MiMynd push service worker.
// Registered from WellnessReminders.jsx so the browser can receive Web Push
// notifications (created via pushManager.subscribe) and display them even when
// the originating tab/page is not in the foreground.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = { title: 'MiMynd', body: '' };
  try {
    if (event.data) payload = event.data.json();
  } catch {
    payload = { title: 'MiMynd', body: event.data ? event.data.text() : '' };
  }
  const title = payload.title || 'MiMynd';
  const options = {
    body: payload.body || '',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [80, 40, 80],
    data: { url: payload.url || '/' },
    requireInteraction: false,
    tag: 'mimynd-reminder',
    renotify: true,
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    (async () => {
      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate && client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })()
  );
});
