import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ZAxis } from 'recharts';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, Minus, Brain, Moon, BookOpen, Zap, X, Info } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';

const MOOD_COLORS = {
  great: '#10b981',
  good: '#3b82f6',
  okay: '#f59e0b',
  low: '#f97316',
  struggling: '#ef4444',
};
const MOOD_EMOJIS = { great: '😄', good: '🙂', okay: '😐', low: '😔', struggling: '😢' };

function scoreToMood(score) {
  if (score >= 8) return 'great';
  if (score >= 6) return 'good';
  if (score >= 4) return 'okay';
  if (score >= 2) return 'low';
  return 'struggling';
}

const correlationFactors = [
  { key: 'sleep_hours', label: 'Sleep', icon: Moon, unit: 'hrs', color: '#6366f1' },
  { key: 'pressure_score', label: 'Pressure', icon: Zap, unit: '/10', color: '#ef4444' },
  { key: 'study_hours', label: 'Study', icon: BookOpen, unit: 'hrs', color: '#f59e0b' },
];

function CorrelationBadge({ value }) {
  if (value > 0.3) return <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold"><TrendingUp className="w-3 h-3" />Positive</span>;
  if (value < -0.3) return <span className="flex items-center gap-1 text-red-500 text-xs font-semibold"><TrendingDown className="w-3 h-3" />Negative</span>;
  return <span className="flex items-center gap-1 text-slate-400 text-xs font-semibold"><Minus className="w-3 h-3" />Neutral</span>;
}

function pearson(xs, ys) {
  const n = xs.length;
  if (n < 3) return 0;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const den = Math.sqrt(xs.reduce((s, x) => s + (x - mx) ** 2, 0) * ys.reduce((s, y) => s + (y - my) ** 2, 0));
  return den === 0 ? 0 : num / den;
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-white shadow-lg rounded-xl p-3 border border-slate-100 text-xs">
        <div className="font-bold text-slate-700 mb-1 flex items-center gap-1"><WinEmoji emoji={MOOD_EMOJIS[d.mood]} size={14} className="inline-block align-middle" /> {d.mood} (score: {d.moodNum})</div>
        <div className="text-slate-500">{d.date}</div>
        {d.sleep_hours != null && <div className="mt-1 inline-flex items-center gap-1"><WinEmoji emoji="😴" size={12} className="inline-block align-middle" /> {d.sleep_hours}h sleep</div>}
        {d.pressure_score != null && <div className="inline-flex items-center gap-1"><WinEmoji emoji="⚡" size={12} className="inline-block align-middle" /> {d.pressure_score}/10 pressure</div>}
        {d.study_hours != null && <div className="inline-flex items-center gap-1"><WinEmoji emoji="📖" size={12} className="inline-block align-middle" /> {d.study_hours}h study</div>}
      </div>
    );
  }
  return null;
};

export default function EmotionDiscovery() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedFactor, setSelectedFactor] = useState('sleep_hours');

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });

  const { data: trackers = [], isLoading } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.filter({ created_by: user?.email }, '-date', 90),
    enabled: !!user,
  });

  // Build joined data from DailyTracker only
  const joined = useMemo(() => {
    return trackers
      .filter(t => t.mood_score != null)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((t, i) => ({
        id: t.id,
        date: t.date,
        moodNum: t.mood_score,
        mood: scoreToMood(t.mood_score),
        sleep_hours: t.sleep_hours ?? null,
        pressure_score: t.pressure_score ?? null,
        study_hours: t.study_hours ?? null,
        x: i,
        y: t.mood_score,
        z: 600,
      }));
  }, [trackers]);

  const moodCounts = useMemo(() => {
    const counts = {};
    joined.forEach(d => { counts[d.mood] = (counts[d.mood] || 0) + 1; });
    return counts;
  }, [joined]);

  const moodCorrelations = useMemo(() => {
    const moods = ['great', 'good', 'okay', 'low', 'struggling'];
    return moods.map(mood => {
      const entries = joined.filter(d => d.mood === mood && d[selectedFactor] != null);
      const moodNums = entries.map(d => d.moodNum);
      const factorVals = entries.map(d => d[selectedFactor]);
      return {
        mood,
        count: entries.length,
        avgFactor: entries.length ? (factorVals.reduce((a, b) => a + b, 0) / entries.length).toFixed(1) : null,
        correlation: pearson(moodNums, factorVals),
      };
    }).filter(m => m.count > 0);
  }, [joined, selectedFactor]);

  const overallCorr = useMemo(() => {
    const valid = joined.filter(d => d[selectedFactor] != null);
    return pearson(valid.map(d => d.moodNum), valid.map(d => d[selectedFactor]));
  }, [joined, selectedFactor]);

  const factorMeta = correlationFactors.find(f => f.key === selectedFactor);
  const chartData = selectedMood ? joined.filter(d => d.mood === selectedMood) : joined;

  if (isLoading) {
    return <div className="text-center py-12 text-slate-400">Loading your data...</div>;
  }

  if (joined.length < 3) {
    return (
      <Card className="border-0 shadow-md">
        <CardContent className="p-8 text-center">
          <div className="mb-4"><WinEmoji emoji="🫧" size={48} className="inline-block align-middle" /></div>
          <h2 className="font-bold text-slate-800 text-lg mb-2">Not enough data yet</h2>
          <p className="text-slate-500 text-sm">Log at least 3 daily tracker entries to unlock your Emotion Discovery map.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mood frequency bubbles */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Your emotion palette — tap to filter</p>
        <div className="flex gap-3 flex-wrap">
          {Object.entries(MOOD_COLORS).map(([mood, color]) => {
            const count = moodCounts[mood] || 0;
            if (!count) return null;
            const size = 40 + count * 6;
            const isSelected = selectedMood === mood;
            return (
              <button
                key={mood}
                onClick={() => setSelectedMood(isSelected ? null : mood)}
                style={{ width: Math.min(size, 88), height: Math.min(size, 88), background: isSelected ? color : color + '22', border: `2px solid ${color}` }}
                className={`rounded-full flex flex-col items-center justify-center transition-all shadow-sm ${isSelected ? 'scale-110 shadow-lg' : 'hover:scale-105'}`}
              >
                <WinEmoji emoji={MOOD_EMOJIS[mood]} size={20} className="inline-block align-middle" />
                <span className={`text-xs font-bold mt-0.5 ${isSelected ? 'text-white' : 'text-slate-700'}`}>{count}</span>
              </button>
            );
          })}
          {selectedMood && (
            <button onClick={() => setSelectedMood(null)} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 self-center ml-2">
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
      </motion.div>

      {/* Timeline scatter chart */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
        <Card className="border-0 shadow-md bg-white">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-slate-600 mb-3 inline-flex items-center gap-1">
              Mood score over time (1–10) {selectedMood ? <>— <WinEmoji emoji={MOOD_EMOJIS[selectedMood]} size={14} className="inline-block align-middle" /> {selectedMood} only</> : ''}
            </p>
            <ResponsiveContainer width="100%" height={180}>
              <ScatterChart margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="x" type="number" domain={['auto', 'auto']} tick={false} axisLine={false} tickLine={false}
                  label={{ value: 'Time →', position: 'insideBottom', dy: 8, fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis dataKey="y" type="number" domain={[0.5, 10.5]} ticks={[1,3,5,7,9]} tick={{ fontSize: 11 }} />
                <ZAxis dataKey="z" range={[60, 60]} />
                <Tooltip content={<CustomTooltip />} />
                <Scatter data={chartData}>
                  {chartData.map((d, i) => (
                    <Cell key={i} fill={MOOD_COLORS[d.mood] + 'cc'} stroke={MOOD_COLORS[d.mood]} strokeWidth={1} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Correlation explorer */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Explore correlations with</p>
        <div className="flex gap-2 flex-wrap mb-4">
          {correlationFactors.map(f => {
            const Icon = f.icon;
            const active = selectedFactor === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setSelectedFactor(f.key)}
                style={{ borderColor: active ? f.color : undefined, color: active ? f.color : undefined, background: active ? f.color + '15' : undefined }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${active ? '' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}
              >
                <Icon className="w-3.5 h-3.5" /> {f.label}
              </button>
            );
          })}
        </div>

        <Card className="border-0 shadow-md bg-white mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-bold text-slate-800">Overall: Mood vs {factorMeta?.label}</p>
                <p className="text-xs text-slate-400">Based on {joined.filter(d => d[selectedFactor] != null).length} matched entries</p>
              </div>
              <CorrelationBadge value={overallCorr} />
            </div>
            <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 leading-relaxed inline-flex items-start gap-1">
              {overallCorr > 0.3
                ? <><WinEmoji emoji="✨" size={12} className="inline-block align-middle" /> {`More ${factorMeta?.label.toLowerCase()} tends to go hand-in-hand with better moods for you.`}</>
                : overallCorr < -0.3
                ? <><WinEmoji emoji="⚠️" size={12} className="inline-block align-middle" /> {`Higher ${factorMeta?.label.toLowerCase()} is linked to lower moods in your data — worth watching.`}</>
                : <><WinEmoji emoji="🔍" size={12} className="inline-block align-middle" /> {`No strong pattern between ${factorMeta?.label.toLowerCase()} and your mood yet. Keep logging!`}</>}
            </div>
          </CardContent>
        </Card>


      </motion.div>

      <Card className="border-0 shadow-sm bg-white/70">
        <CardContent className="p-4 flex gap-3">
          <Info className="w-4 h-4 text-violet-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-slate-500 leading-relaxed">
            Patterns are calculated from your Daily Tracker entries. The more you log, the clearer the picture. Bubble size reflects how often you felt that way.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}