import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LifeBuoy, Heart } from 'lucide-react';
import { detectSevere } from '@/lib/crisisKeywords';

const DISMISS_KEY = 'feelingsBadEntriesDismissed';
const WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const within7 = (d) => {
  if (!d) return false;
  return new Date(d).getTime() >= Date.now() - WINDOW_MS;
};

// Shows on the Feelings page when the user's recent check-ins or journal have
// been genuinely low (a low/struggling mood, a tracker score of 4 or under, or
// crisis language in a journal) — a warm nudge toward help with a big Get Help
// button. Dismissing hides it for the rest of the day so it never nags.
export default function BadEntriesHelpCard({ journals = [], trackers = [], moodEntries = [] }) {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(DISMISS_KEY) || '{}').date === new Date().toDateString();
    } catch { return false; }
  });

  const badMoodRecent = moodEntries.some((m) => ['low', 'struggling'].includes(m.mood) && within7(m.created_date));
  const badTrackerRecent = trackers.some((t) => (typeof t.mood_score === 'number' ? t.mood_score : 99) <= 4 && within7(t.date || t.created_date));
  const badJournalRecent = journals.some((j) => within7(j.created_date) && detectSevere(`${j.title || ''} ${j.content || ''}`));

  if (dismissed || !(badMoodRecent || badTrackerRecent || badJournalRecent)) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, JSON.stringify({ date: new Date().toDateString() }));
    setDismissed(true);
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-6">
        <div className="rounded-3xl bg-gradient-to-br from-rose-500 to-pink-600 p-5 text-white shadow-lg">
          <div className="flex items-center gap-2 mb-1">
            <Heart className="w-5 h-5 fill-white" />
            <h3 className="font-black text-lg">Things have felt heavy lately</h3>
          </div>
          <p className="text-white/90 text-sm mb-4">Your recent check-ins and journal show you've been having a hard time. You don't have to sit with it alone — reach out whenever you're ready.</p>
          <Link to="/CrisisSupport" className="flex items-center justify-center gap-2 rounded-2xl bg-white text-rose-600 font-black text-base h-14 shadow hover:scale-[1.02] active:scale-95 transition-transform">
            <LifeBuoy className="w-6 h-6" /> Get Help
          </Link>
          <button onClick={dismiss} className="w-full mt-2 text-white/70 hover:text-white text-xs font-semibold">I'm okay for now</button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}