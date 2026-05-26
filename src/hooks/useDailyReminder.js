import { useEffect } from 'react';

/**
 * Registers a Service Worker and schedules a daily reminder notification
 * via the SW — fires even when the app tab is closed (as long as the browser is open).
 *
 * @param {object} opts
 * @param {boolean} opts.enabled       - whether reminders are on
 * @param {number}  opts.notifHour     - hour (0-23) to send the reminder
 * @param {boolean} opts.trackerDone   - if today's tracker is already complete
 * @param {string}  opts.userName      - user's name for the message
 */
export default function useDailyReminder({ enabled, notifHour = 20, trackerDone, userName = 'there' }) {
  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('Notification' in window)) return;
    if (!enabled) return;

    let swReg = null;

    const register = async () => {
      try {
        swReg = await navigator.serviceWorker.register('/sw.js');
      } catch {
        return;
      }

      // Request permission if not yet granted
      let permission = Notification.permission;
      if (permission === 'default') {
        permission = await Notification.requestPermission();
      }
      if (permission !== 'granted') return;

      // Calculate ms until the target hour today
      const now = new Date();
      const target = new Date();
      target.setHours(notifHour, 0, 0, 0);

      // If it's already past today's target, schedule for tomorrow
      if (now >= target) target.setDate(target.getDate() + 1);

      // Don't schedule if tracker is already done today (only relevant for same-day)
      if (trackerDone && now < target) return;

      const delay = target - now;
      const today = now.toISOString().split('T')[0];
      const lastScheduled = localStorage.getItem('swReminderScheduled');

      // Only schedule once per day
      if (lastScheduled === today) return;
      localStorage.setItem('swReminderScheduled', today);

      await navigator.serviceWorker.ready;
      const sw = swReg.active || (await navigator.serviceWorker.ready).active;
      if (!sw) return;

      sw.postMessage({
        type: 'SCHEDULE_REMINDER',
        delay,
        title: "Don't lose your streak! 🐦 FlockMind",
        body: `Hey ${userName}! Quick 30-second check-in — how are you feeling today?`,
      });
    };

    register();
  }, [enabled, notifHour, trackerDone, userName]);
}