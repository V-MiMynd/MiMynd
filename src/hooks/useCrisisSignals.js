import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { detectCrisis, detectPlan, detectSevere } from '@/lib/crisisKeywords';

// Decides whether the home page should show the big "reach out right now"
// banner, and when to alert the user's emergency contacts by email:
//   • Crisis content — suicide, self-harm, severe hopelessness, loneliness, or
//     a stated plan — alerts contacts right away, and a fresh email goes out
//     each new day that content shows up again.
//   • Softer signals (a crisis phrase in a daily check-in note, or a run of
//     bad-mood days) only trigger one "check in on them" email a week, so
//     contacts are not bombarded when things are merely rough.

const BAD_MOODS = ['low', 'struggling'];
const BAD_TRACKER_CEILING = 4; // mood_score <= 4 counts as a bad day
const WINDOW_DAYS = 7;
const BAD_DAY_THRESHOLD = 4; // 4+ bad days shows the same big message
const CRISIS_NOTIFY_KEY = 'emergencyContactNotifiedOn';
const WEEKLY_NOTIFY_KEY = 'emergencyContactWeeklyOn';

const dayKey = (val) => {
  if (!val) return '';
  const s = String(val);
  if (s.length === 10) return s;
  const d = new Date(s);
  if (isNaN(d.getTime())) return s.substring(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Monday of the current week (yyyy-mm-dd). Used to dedupe the softer weekly
// check-in to one email per calendar week per contact.
const mondayKey = (d = new Date()) => {
  const date = new Date(d);
  const day = (date.getDay() + 6) % 7; // 0 = Monday
  date.setDate(date.getDate() - day);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export default function useCrisisSignals({ journals = [], dailyTrackers = [], moodEntries = [], contacts = [] }) {
  const sinceMs = Date.now() - WINDOW_DAYS * 86400000;

  const recentJournals = journals.filter((j) => j.created_date && new Date(j.created_date).getTime() >= sinceMs);
  const severe = recentJournals.some((j) => detectSevere(`${j.title || ''} ${j.content || ''}`));
  const plan = recentJournals.some((j) => detectPlan(`${j.title || ''} ${j.content || ''}`));

  const badDays = new Set();
  moodEntries.forEach((m) => {
    if (BAD_MOODS.includes(m.mood) && new Date(m.created_date).getTime() >= sinceMs) {
      badDays.add(dayKey(m.created_date));
    }
  });
  dailyTrackers.forEach((t) => {
    const when = t.date || t.created_date;
    const ts = t.date ? new Date(`${t.date}T00:00:00`).getTime() : new Date(when).getTime();
    if (ts >= sinceMs && (t.mood_score || 0) <= BAD_TRACKER_CEILING) badDays.add(dayKey(when));
  });
  const badMoodDays = badDays.size;

  // "Bad notes" in a daily check-in: the note field is short, so a crisis phrase
  // in it is a strong signal in its own right.
  const worryingNote = dailyTrackers.some((t) => {
    const when = t.date || t.created_date;
    const ts = t.date ? new Date(`${t.date}T00:00:00`).getTime() : new Date(when).getTime();
    return ts >= sinceMs && detectCrisis(t.notes || '');
  });

  const showBanner = severe || plan || badMoodDays >= BAD_DAY_THRESHOLD;

  // Crisis content alerts contacts right away, and again each new day it shows
  // up. Softer signals are throttled to a single check-in email a week.
  const crisis = !!(plan || severe);
  const weeklySignal = !crisis && (!!worryingNote || badMoodDays >= BAD_DAY_THRESHOLD);

  const recordAlert = (crisisFlag, reasonText, res) => {
    try {
      localStorage.setItem('lastEmergencyAlert', JSON.stringify({
        when: new Date().toISOString(),
        crisis: crisisFlag,
        reasonText,
        contacts: Array.isArray(res?.contacts) ? res.contacts : [],
      }));
      // Let the app-wide notice re-read the new alert right away.
      window.dispatchEvent(new Event('emergencyAlertSent'));
    } catch {}
  };

  useEffect(() => {
    if (contacts.length === 0) return;
    if (crisis) {
      const today = dayKey(new Date());
      if (localStorage.getItem(CRISIS_NOTIFY_KEY) === today) return;
      localStorage.setItem(CRISIS_NOTIFY_KEY, today);
      const reasonText = plan
        ? "your recent journal mentioned a specific plan to end your life"
        : "your recent journal mentioned suicide, self-harm, or feeling hopeless or alone";
      base44.functions.invoke('notifyEmergencyContacts', { crisis: true })
        .then((res) => recordAlert(true, reasonText, res))
        .catch(() => {});
    } else if (weeklySignal) {
      const week = mondayKey(new Date());
      if (localStorage.getItem(WEEKLY_NOTIFY_KEY) === week) return;
      localStorage.setItem(WEEKLY_NOTIFY_KEY, week);
      const reasonText = badMoodDays >= BAD_DAY_THRESHOLD
        ? "you've had several low-mood days this week"
        : "a recent check-in note included a worrying phrase";
      base44.functions.invoke('notifyEmergencyContacts', { crisis: false })
        .then((res) => recordAlert(false, reasonText, res))
        .catch(() => {});
    }
  }, [crisis, weeklySignal, contacts.length, plan, badMoodDays]);

  return { showBanner, plan, severe, badMoodDays };
}