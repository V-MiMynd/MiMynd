import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

// Detects when a user has been persistently low: both bad journal entries AND
// bad daily check-ins over the last several days. Used to surface a gentle
// "it might help to talk to someone" prompt across the app.

const BAD_MOODS = ['low', 'struggling'];
const BAD_TRACKER_CEILING = 4; // mood_score <= 4 counts as "bad"
const WINDOW_DAYS = 3;

const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

export default function usePersistentLowMood() {
  return useQuery({
    queryKey: ['persistentLowMood'],
    queryFn: async () => {
      try {
        const user = await base44.auth.me();
        const sinceMs = Date.now() - WINDOW_DAYS * 86400000;
        const [journals, trackers] = await Promise.all([
          base44.entities.JournalEntry.filter({ created_by: user.email }, '-created_date', 50),
          base44.entities.DailyTracker.filter({ created_by: user.email }, '-created_date', 50),
        ]);
        const recentJ = journals.filter((j) => new Date(j.created_date).getTime() >= sinceMs);
        const recentT = trackers.filter((t) => new Date(t.created_date).getTime() >= sinceMs);
        const badJ = recentJ.filter((j) => BAD_MOODS.includes(j.mood));
        const badT = recentT.filter((t) => (t.mood_score || 0) <= BAD_TRACKER_CEILING);
        const badDays = new Set([...badJ.map((j) => dayKey(j.created_date)), ...badT.map((t) => dayKey(t.created_date))]);
        return badJ.length >= 1 && badT.length >= 1 && badDays.size >= 2;
      } catch {
        return false;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}