import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { detectPlan, detectSevere } from '@/lib/crisisKeywords';

// Decides whether the home page should show the big "reach out right now"
// banner, based on the user's own recent writing and check-ins:
//   1. a recent journal entry showing signs of loneliness, self-harm or suicide
//   2. 4 or more bad-mood days in the last week
// When a journal shows a stated plan (something extreme), the user's emergency
// contacts are alerted once a day so they can check in.

const BAD_MOODS = ['low', 'struggling'];
const BAD_TRACKER_CEILING = 4; // mood_score <= 4 counts as a bad day
const WINDOW_DAYS = 7;
const BAD_DAY_THRESHOLD = 4; // 4+ bad days shows the same big message
const NOTIFY_KEY = 'emergencyContactNotifiedOn';

const dayKey = (val) => {
  if (!val) return '';
  const s = String(val);
  if (s.length === 10) return s;
  const d = new Date(s);
  if (isNaN(d.getTime())) return s.substring(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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

  const showBanner = severe || plan || badMoodDays >= BAD_DAY_THRESHOLD;

  useEffect(() => {
    if (!plan || contacts.length === 0) return;
    const today = dayKey(new Date());
    if (localStorage.getItem(NOTIFY_KEY) === today) return;
    localStorage.setItem(NOTIFY_KEY, today);
    base44.functions.invoke('notifyEmergencyContacts', {}).catch(() => {});
  }, [plan, contacts.length]);

  return { showBanner, plan, severe, badMoodDays };
}