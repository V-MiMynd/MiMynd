import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Schedules a daily reminder notification via the SW and/or sends
 * a catch-up email when the user opens the app past their reminder time
 * without having checked in.
 */
export default function useDailyReminder({
  enabled,
  notifHour = 20,
  notifType = 'email',
  trackerDone,
  userName = 'there',
  userEmail,
}) {
  // --- Service worker / push notification scheduling ---
  useEffect(() => {
    if (!enabled) return;
    if (notifType !== 'push' && notifType !== 'both') return;
    if (!('serviceWorker' in navigator) || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const register = async () => {
      try {
        const swReg = await navigator.serviceWorker.register('/sw.js');

        const now = new Date();
        const target = new Date();
        target.setHours(notifHour, 0, 0, 0);
        if (now >= target) target.setDate(target.getDate() + 1);

        // Skip if already done today and reminder hasn't fired yet
        if (trackerDone && now < target) return;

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
          title: "Don't lose your streak! 🐦 FlockMind",
          body: `Hey ${userName}! Quick check-in — how are you feeling today?`,
        });
      } catch {
        // silent fail
      }
    };

    register();
  }, [enabled, notifHour, notifType, trackerDone, userName]);

  // --- Email catch-up: send reminder email if user opens app past their set hour without checking in ---
  useEffect(() => {
    if (!enabled) return;
    if (notifType !== 'email' && notifType !== 'both') return;
    if (!userEmail) return;
    if (trackerDone) return;

    const now = new Date();
    const currentHour = now.getHours();
    const today = now.toISOString().split('T')[0];
    const emailSentKey = `reminderEmailSent_${today}`;

    // Only send if it's past their reminder hour and we haven't sent today
    if (currentHour < notifHour) return;
    if (localStorage.getItem(emailSentKey)) return;

    localStorage.setItem(emailSentKey, '1');

    base44.integrations.Core.SendEmail({
      to: userEmail,
      subject: `🐦 FlockMind — You haven't checked in yet today!`,
      body: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#fafafa;border-radius:16px;">
        <div style="text-align:center;margin-bottom:24px;">
          <span style="font-size:48px;">🐦</span>
          <h1 style="font-size:22px;font-weight:800;color:#1e293b;margin:12px 0 4px;">Hey ${userName}! 👋</h1>
          <p style="color:#64748b;font-size:15px;margin:0;">Your daily wellness reminder from FlockMind</p>
        </div>
        <div style="background:linear-gradient(135deg,#7c3aed,#a855f7);border-radius:12px;padding:20px;color:white;margin-bottom:20px;">
          <p style="margin:0;font-size:16px;font-weight:600;">You haven't checked in yet today 💜</p>
          <p style="margin:8px 0 0;font-size:13px;opacity:.85;">Taking just 2 minutes to log your mood can make a real difference to your mental wellness.</p>
        </div>
        <p style="color:#475569;font-size:14px;text-align:center;">Open FlockMind now to log your mood, sleep, and how you're coping.</p>
        <p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:24px;">You're receiving this because you enabled Wellness Reminders. You can turn them off in your Profile settings.</p>
      </div>`,
      from_name: 'FlockMind',
    }).catch(() => {});
  }, [enabled, notifHour, notifType, trackerDone, userEmail]);
}