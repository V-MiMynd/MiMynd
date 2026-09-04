import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { buildWaitingLines } from '@/lib/waitingCompanion';

// Builds the waiting companion's tailored comfort lines from the user's
// recent journals, daily check-ins, and school-mode activity. Only fetched
// when the companion is actually in the "waiting" state (enabled flag).
export default function useWaitingCompanionLines(enabled = true) {
  return useQuery({
    queryKey: ['waitingCompanionLines'],
    queryFn: async () => {
      try {
        const user = await base44.auth.me();
        const [journals, trackers, activityLogs] = await Promise.all([
          base44.entities.JournalEntry.filter({ created_by: user.email }, '-created_date', 20),
          base44.entities.DailyTracker.filter({ created_by: user.email }, '-date', 7),
          base44.entities.ActivityLog.filter({ created_by: user.email }, '-activity_date', 50),
        ]);
        const schoolActive = (activityLogs || []).some((l) => l.activity_type === 'study_read');
        return buildWaitingLines({ journals, trackers, schoolActive });
      } catch {
        return buildWaitingLines({});
      }
    },
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}