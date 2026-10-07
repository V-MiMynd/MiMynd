import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { detectTopics, suggestedLinesFor } from '@/lib/crisisTopics';

// Only the last few months matter, and only a page of them: the suggestion is
// about what has been on the user's mind lately, not their whole history.
const WINDOW_DAYS = 120;
const LIMIT = 50;

// The extra crisis lines worth offering this particular user, worked out from
// their own recent entries — a journal, a check-in note, or a mood note that
// points at a specific problem.
export default function useSuggestedCrisisLines() {
  const { data = [] } = useQuery({
    queryKey: ['suggestedCrisisLines'],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const since = new Date(Date.now() - WINDOW_DAYS * 86400000).toISOString();
      const options = { sort: '-created_date', limit: LIMIT };
      const [journals, trackers, moods] = await Promise.all([
        base44.entities.JournalEntry.filter({ created_date: { $gte: since } }, { ...options, fields: ['title', 'content'] }),
        base44.entities.DailyTracker.filter({ created_date: { $gte: since } }, { ...options, fields: ['notes'] }),
        base44.entities.MoodEntry.filter({ created_date: { $gte: since } }, { ...options, fields: ['note'] }),
      ]);
      const text = [
        ...journals.items.map((j) => `${j.title || ''} ${j.content || ''}`),
        ...trackers.items.map((t) => t.notes || ''),
        ...moods.items.map((m) => m.note || ''),
      ].join(' \n ');
      return suggestedLinesFor(detectTopics(text));
    },
  });

  return data;
}