/* MiMynd service worker — local in-browser push reminders.
 *
 * The app's "Push" and "Both" notification options post a SCHEDULE_REMINDER
 * message to this worker. It fires a Notification at the scheduled time.
 *
 * Important limitation (also disclosed in the UI): this only reaches the user
 * while the browser/app is open — a service worker cannot wake a closed
 * browser. For reminders that arrive even when the browser is closed, the
 * server-side email path (sendDailyReminders / sendBedtimeReminders workflows)
 * is the reliable channel. This worker makes the Push/Both option functional
 * for the in-session case so users aren't limited to email only.
 */

const PING_INTERVAL_MS = 25_000; // keep the worker alive while the browser is open

// In-memory scheduled jobs keyed by an id. Cleared after firing or on cancel.
const jobs = new Map();
let nextId = 1;

function armJob({ id, fireAt, title, body }) {
  const delay = Math.max(0, fireAt - Date.now());
  const timer = setTimeout(() => {
    fireNotification(title, body);
    jobs.delete(id);
  }, delay);
  jobs.set(id, { timer, fireAt, title, body });
}

function fireNotification(title, body) {
  self.registration.showNotification(title || 'MiMynd', {
    body: body || '',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: 'mimynd-reminder',
    renotify: true,
    data: { url: self.registration ? '/' : '/' },
  });
}

// Keep the worker alive while at least one client (page) is open, so long-delay
// timers survive instead of being killed by the browser's idle shutdown.
setInterval(() => {
  if (jobs.size === 0) return;
  // Re-arm any job whose timer was cleared by a worker restart.
  for (const [id, job] of jobs) {
    if (!job.timer) {
      armJob({ id, fireAt: job.fireAt, title: job.title, body: job.body });
    }
  }
}, PING_INTERVAL_MS);

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SCHEDULE_REMINDER') {
    const fireAt = Date.now() + Math.max(0, Number(data.delay) || 0);
    armJob({
      id: nextId++,
      fireAt,
      title: data.title,
      body: data.body,
    });
    if (event.source && event.source.postMessage) {
      event.source.postMessage({ type: 'SCHEDULED', fireAt });
    }
  } else if (data.type === 'CANCEL_REMINDERS') {
    for (const [, job] of jobs) clearTimeout(job.timer);
    jobs.clear();
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of all) {
        try {
          await client.focus();
          if (client.url && client.focus) return;
        } catch { /* ignore */ }
      }
      try {
        return await self.clients.openWindow(targetUrl);
      } catch { /* ignore */ }
    })()
  );
});

self.addEventListener('push', (event) => {
  // Reserved for future server-driven Web Push (VAPID). Not used today.
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = {}; }
  event.waitUntil(fireNotification(payload.title || 'MiMynd', payload.body || ''));
});
