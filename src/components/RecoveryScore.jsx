import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { subDays } from 'date-fns';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';
import WinEmoji from '@/components/WinEmoji';

function calcWellnessScore(tracker) {
  const mood = (tracker.mood_score || 5) / 10;
  const sleep = Math.min((tracker.sleep_hours || 6) / 9, 1);
  const pressure = 1 - (tracker.pressure_score || 5) / 10;
  return Math.round((mood * 0.4 + sleep * 0.35 + pressure * 0.25) * 100);
}

function detectJournalSentiment(journals = []) {
  const cutoff = subDays(new Date(), 7);
  cutoff.setHours(0, 0, 0, 0);
  const thisWeek = journals.filter(j => j.created_date && new Date(j.created_date) >= cutoff);
  if (thisWeek.length === 0) return { positive: false, negative: false, empty: true };
  const text = thisWeek.map(j => ((j.content || '') + ' ' + (j.title || '')).toLowerCase()).join(' ');
  const positive = /grateful|happy|proud|excited|good day|felt better|progress|calm|relaxed|hopeful/i.test(text);
  const negative = /overwhelm|hopeless|struggling|exhausted|anxious|can't cope|too much/i.test(text);
  return { positive, negative, empty: false };
}

export default function RecoveryScore({ trackers, journals = [] }) {
  const { current, previous, trend, label, color, bg, icon: Icon, message } = useMemo(() => {
    const cutoff7 = subDays(new Date(), 7);
    cutoff7.setHours(0, 0, 0, 0);
    const cutoff14 = subDays(new Date(), 14);
    cutoff14.setHours(0, 0, 0, 0);

    const thisWeek = trackers.filter(t => t.date && new Date(t.date + 'T00:00:00') >= cutoff7);
    const lastWeek = trackers.filter(t => {
      const d = new Date(t.date + 'T00:00:00');
      return t.date && d >= cutoff14 && d < cutoff7;
    });

    if (thisWeek.length === 0) return { current: null };

    const current = Math.round(thisWeek.reduce((s, t) => s + calcWellnessScore(t), 0) / thisWeek.length);
    const previous = lastWeek.length > 0
      ? Math.round(lastWeek.reduce((s, t) => s + calcWellnessScore(t), 0) / lastWeek.length)
      : null;

    const diff = previous !== null ? current - previous : 0;
    const trend = diff > 5 ? 'up' : diff < -5 ? 'down' : 'stable';

    const getLabel = (score) => {
      if (score >= 75) return 'Thriving';
      if (score >= 55) return 'Recovering';
      if (score >= 35) return 'Holding On';
      return 'Struggling';
    };

    const configs = {
      up: { color: 'text-emerald-600', bg: 'bg-emerald-50', icon: TrendingUp, message: `Up ${diff} points from last week — you're building momentum. What's going well?` },
      down: { color: 'text-rose-500', bg: 'bg-rose-50', icon: TrendingDown, message: `Down ${Math.abs(diff)} points from last week. That's okay — noticing a dip is the first step to changing it.` },
      stable: { color: 'text-indigo-500', bg: 'bg-indigo-50', icon: Minus, message: previous !== null ? `Holding steady compared to last week. Consistency is underrated.` : `This is your baseline — keep checking in to see trends over time.` },
    };

    return { current, previous, trend, label: getLabel(current), ...configs[trend] };
  }, [trackers]);

  const journalSentiment = detectJournalSentiment(journals);

  if (!current) return null;

  return (
    <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <WinEmoji emoji="💚" size={16} className="inline-block align-middle" /> Recovery Score
        </CardTitle>
        <p className="text-xs text-slate-400">Your wellness trend this week vs last week</p>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 mb-4">
          <div className="relative w-20 h-20">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72">
              <circle cx="36" cy="36" r="30" fill="none" stroke="hsl(var(--border))" strokeWidth="8" />
              <motion.circle
                cx="36" cy="36" r="30"
                fill="none"
                stroke={current >= 75 ? '#10b981' : current >= 55 ? '#6366f1' : current >= 35 ? '#f59e0b' : '#f43f5e'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 30}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 30 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 30 * (1 - current / 100) }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className={`text-lg font-bold ${color}`}>{current}</span>
              <span className="text-xs text-slate-400">/ 100</span>
            </div>
          </div>
          <div className="flex-1">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${bg} ${color} mb-1`}>
              <Icon className="w-4 h-4" strokeWidth={2} />
              {label}
            </div>
            {previous !== null && (
              <p className="text-xs text-slate-500">Last week: {previous}/100</p>
            )}
          </div>
        </div>
        <div className={`rounded-lg p-3 text-xs ${bg} ${color}`}>
          {message}
          {journalSentiment.empty && <Link to="/Feelings" className="block mt-1 opacity-80 underline underline-offset-2 inline-flex items-center gap-1"><WinEmoji emoji="📓" size={12} className="inline-block align-middle" /> No journal entries this week — add one to deepen your insights.</Link>}
          {!journalSentiment.empty && journalSentiment.positive && <span className="block mt-1 opacity-80 inline-flex items-center gap-1"><WinEmoji emoji="📓" size={12} className="inline-block align-middle" /> Your journal reflects positive moments this week — that's real progress.</span>}
          {!journalSentiment.empty && journalSentiment.negative && !journalSentiment.positive && <span className="block mt-1 opacity-80 inline-flex items-center gap-1"><WinEmoji emoji="📓" size={12} className="inline-block align-middle" /> Your journal reflects some heavy feelings — the Support tab has people who can help.</span>}
        </div>
      </CardContent>
    </Card>
  );
}