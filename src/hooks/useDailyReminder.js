import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Schedules an in-browser push reminder for the user's chosen time when push is
 * enabled. The actual "fire at exactly your chosen time" email reminder is handled
 * server-side by the DailyReminderDispatch workflow + sendDailyReminders function,
 * so it works even when the app/browser is closed.
 */
export default function useDailyReminder({
  enabled,
  notifHour = 20,
  notifType = 'email',
  trackerDone,
  userName = 'there',
  userEmail,
}) {
  useEffect(() => {
    if (!enabled) return;
    if (notifType !== 'push' && notifType !== 'both') return;
    if (!('serviceWorker' in navigator) || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const register = async () => {
      try {
        if (trackerDone) return; // already checked in today

        const swReg = await navigator.serviceWorker.register('/sw.js');
        const now = new Date();
        const target = new Date();
        target.setHours(notifHour, 0, 0, 0);
        if (now >= target) target.setDate(target.getDate() + 1);

        const delay = target - now;
        const today = now.toISOString().split('T')[0];
        const lastKey = `swReminderScheduled_${notifHour}`;
        if (localStorage.getItem(lastKey) === today) return;
        localStorage.setItem(lastKey, today);

        await navigator.serviceWorker.ready;
        const sw = swReg.active || (await navigator.serviceWorker.ready).active;
        if (!sw) return;

        sw.postMessage({
          type: 'SCHEDULE_REMINDER',
          delay,
          title: "Don't lose your streak! FlockMind",
          body: `Hey ${userName}! Quick check-in — how are you feeling today?`,
        });
      } catch {
        // silent fail
      }
    };

    register();
  }, [enabled, notifHour, notifType, trackerDone, userName]);
}