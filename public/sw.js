// MiMynd service worker — receives Web Push messages from the server
// (VAPID) and displays them as system notifications. This runs in the
// background even when the app/tab is closed, so reminders reach the user
// on their phone without the app being open.
//
// NOTE (iOS Safari): Web Push on iPhone only works when MiMynd is "Added to
// Home Screen" (installed as a PWA). On Android/Chrome and desktop, it works
// from any browser with push permission granted.

const APP_URL = 'https://mimynd.base44.app';
const ICON_URL = 'https://media.base44.com/images/public/699a08be47a8b2395f1aaece/ea03e0734_MiMyndlogo2.png';

// Take control immediately on install so a freshly registered SW starts
// handling push events without waiting for all tabs to close.
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

function decodePayload(event) {
  // Standard path: the push message carries our { title, body } JSON.
  if (event.data) {
    try {
      const text = event.data.text();
      if (text) {
        const data = JSON.parse(text);
        if (data && (data.title || data.body)) return data;
      }
    } catch {
      /* fall through to defaults */
    }
  }
  return { title: 'MiMynd', body: "Time for your daily check-in 💜" };
}

self.addEventListener('push', (event) => {
  const data = decodePayload(event);
  const title = data.title || 'MiMynd';
  const options = {
    body: data.body || '',
    icon: ICON_URL,
    badge: ICON_URL,
    vibrate: [60, 30, 60],
    data: { url: data.url || APP_URL },
    tag: 'mimynd-reminder',
    renotify: true,
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || APP_URL;
  event.waitUntil(
    (async () => {
      const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of allClients) {
        // Focus an already-open MiMynd tab if one exists.
        if (client.url.includes(self.location.origin)) {
          try { await client.focus(); } catch { /* ignore */ }
          return;
        }
      }
      // Otherwise open a new tab.
      try {
        await self.clients.openWindow(targetUrl);
      } catch {
        /* openWindow may be unavailable in some contexts */
      }
    })()
  );
});
