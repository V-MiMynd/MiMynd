import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ZAxis } from 'recharts';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, Minus, Brain, Moon, BookOpen, Zap, X, Info } from 'lucide-react';

const MOOD_SCORES = { great: 5, good: 4, okay: 3, low: 2, struggling: 1 };
const MOOD_COLORS = {
  great: '#10b981',
  good: '#3b82f6',
  okay: '#f59e0b',
  low: '#f97316',
  struggling: '#ef4444',
};
const MOOD_EMOJIS = { great: '😄', good: '🙂', okay: '😐', low: '😔', struggling: '😢' };

const correlationFactors = [
  { key: 'sleep_hours', label: 'Sleep', icon: Moon, unit: 'hrs', color: '#6366f1' },
  { key: 'pressure_score', label: 'Pressure', icon: Zap, unit: '/10', color: '#ef4444' },
  { key: 'study_hours', label: 'Study', icon: BookOpen, unit: 'hrs', color: '#f59e0b' },
  { key: 'mood_score', label: 'Mood Score', icon: Brain, unit: '/10', color: '#10b981' },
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
        <div className="font-bold text-slate-700 mb-1">{MOOD_EMOJIS[d.mood]} {d.mood}</div>
        <div className="text-slate-500">{d.date}</div>
        {d.sleep_hours != null && <div className="mt-1">😴 {d.sleep_hours}h sleep</div>}
        {d.pressure_score != null && <div>⚡ {d.pressure_score}/10 pressure</div>}
        {d.study_hours != null && <div>📖 {d.study_hours}h study</div>}
      </div>
    );
  }
  return null;
};

export default function EmotionDiscovery() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedFactor, setSelectedFactor] = useState('sleep_hours');

  const { data: moodEntries = [] } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-created_date', 90),
  });

  const { data: trackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.list('-date', 90),
  });

  // Join mood entries with tracker data by date
  const joined = useMemo(() => {
    const trackerMap = {};
    trackers.forEach(t => { trackerMap[t.date] = t; });

    return moodEntries.map((m, i) => {
      const date = m.created_date?.split('T')[0];
      const tracker = trackerMap[date] || {};
      return {
        id: m.id,
        mood: m.mood,
        moodNum: MOOD_SCORES[m.mood] ?? 3,
        date,
        index: i,
        sleep_hours: tracker.sleep_hours ?? null,
        pressure_score: tracker.pressure_score ?? null,
        study_hours: tracker.study_hours ?? null,
        mood_score: tracker.mood_score ?? null,
        z: 600,
      };
    }).filter(d => d.mood);
  }, [moodEntries, trackers]);

  // Bubble chart: x = time index, y = mood score
  const chartData = useMemo(() =>
    joined.map((d, i) => ({ ...d, x: i, y: d.moodNum })),
    [joined]
  );

  // Filter by selected mood for detail panel
  const filteredForDetail = selectedMood
    ? joined.filter(d => d.mood === selectedMood && d[selectedFactor] != null)
    : joined.filter(d => d[selectedFactor] != null);

  // Correlations per mood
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

  // Overall correlation
  const overallCorr = useMemo(() => {
    const valid = joined.filter(d => d[selectedFactor] != null);
    return pearson(valid.map(d => d.moodNum), valid.map(d => d[selectedFactor]));
  }, [joined, selectedFactor]);

  const factorMeta = correlationFactors.find(f => f.key === selectedFactor);

  const moodCounts = useMemo(() => {
    const counts = {};
    joined.forEach(d => { counts[d.mood] = (counts[d.mood] || 0) + 1; });
    return counts;
  }, [joined]);

  if (joined.length < 3) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50/30 to-indigo-50/20 flex items-center justify-center px-6">
        <Card className="border-0 shadow-lg max-w-sm w-full">
          <CardContent className="p-8 text-center">
            <div className="text-5xl mb-4">🫧</div>
            <h2 className="font-bold text-slate-800 text-lg mb-2">Not enough data yet</h2>
            <p className="text-slate-500 text-sm">Log at least 3 mood entries on the Feelings page to unlock your Emotion Discovery map.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50/30 to-indigo-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-28">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Emotion Discovery</h1>
          <p className="text-slate-500 mt-1 text-sm">Tap a mood bubble to explore what's behind it</p>
        </motion.div>

        {/* Mood frequency bubbles */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="mb-6">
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
                  <span className="text-lg leading-none">{MOOD_EMOJIS[mood]}</span>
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
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="mb-6">
          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-slate-600 mb-3">Mood over time {selectedMood ? `— showing ${MOOD_EMOJIS[selectedMood]} ${selectedMood} only` : ''}</p>
              <ResponsiveContainer width="100%" height={180}>
                <ScatterChart margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="x" type="number" domain={['auto','auto']} tick={false} axisLine={false} tickLine={false} label={{ value: 'Time →', position: 'insideBottom', dy: 8, fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis dataKey="y" type="number" domain={[0.5, 5.5]} ticks={[1,2,3,4,5]} tickFormatter={v => ['','😢','😔','😐','🙂','😄'][v] || ''} tick={{ fontSize: 14 }} />
                  <ZAxis dataKey="z" range={[80, 80]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Scatter data={selectedMood ? chartData.filter(d => d.mood === selectedMood) : chartData}>
                    {(selectedMood ? chartData.filter(d => d.mood === selectedMood) : chartData).map((d, i) => (
                      <Cell key={i} fill={MOOD_COLORS[d.mood] + 'cc'} stroke={MOOD_COLORS[d.mood]} strokeWidth={1} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Correlation explorer */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="mb-6">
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

          {/* Overall insight */}
          <Card className="border-0 shadow-md bg-white mb-4">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-bold text-slate-800">Overall: Mood vs {factorMeta?.label}</p>
                  <p className="text-xs text-slate-400">Based on {joined.filter(d => d[selectedFactor] != null).length} matched entries</p>
                </div>
                <CorrelationBadge value={overallCorr} />
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 leading-relaxed">
                {overallCorr > 0.3
                  ? `✨ More ${factorMeta?.label.toLowerCase()} tends to go hand-in-hand with better moods for you.`
                  : overallCorr < -0.3
                  ? `⚠️ Higher ${factorMeta?.label.toLowerCase()} is linked to lower moods in your data — worth watching.`
                  : `🔍 No strong pattern between ${factorMeta?.label.toLowerCase()} and your mood yet. Keep logging!`}
              </div>
            </CardContent>
          </Card>

          {/* Per-mood breakdown */}
          <div className="space-y-3">
            {moodCorrelations.map(mc => (
              <Card key={mc.mood} className={`border-0 shadow-sm transition-all ${selectedMood === mc.mood ? 'ring-2' : ''}`} style={{ ringColor: MOOD_COLORS[mc.mood] }}>
                <CardContent className="p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                    style={{ background: MOOD_COLORS[mc.mood] + '22' }}>
                    {MOOD_EMOJIS[mc.mood]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-700 capitalize">{mc.mood}</span>
                      <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-500">{mc.count}x logged</Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Avg {factorMeta?.label}: <strong>{mc.avgFactor}{factorMeta?.unit}</strong>
                    </p>
                  </div>
                  <CorrelationBadge value={mc.correlation} />
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Info card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-0 shadow-sm bg-white/70 backdrop-blur">
            <CardContent className="p-4 flex gap-3">
              <Info className="w-4 h-4 text-violet-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-500 leading-relaxed">
                Patterns are calculated from your logged moods and daily tracker entries. The more you log, the clearer the picture. Correlations above ±0.3 suggest a meaningful relationship.
              </p>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </div>
  );
}