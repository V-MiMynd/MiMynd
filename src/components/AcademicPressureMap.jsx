import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, subDays, parseISO } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import WinEmoji from '@/components/WinEmoji';

const ACADEMIC_EVENTS = [
  { name: 'Finals Week', keywords: ['final', 'finals', 'exam', 'exams', 'end of year'] },
  { name: 'AP Season', keywords: ['ap exam', 'ap test', 'advanced placement', 'ap season'] },
  { name: 'Science Fair', keywords: ['science fair', 'project', 'lab report', 'research project'] },
  { name: 'Big Project', keywords: ['project', 'presentation', 'essay', 'paper', 'report'] },
  { name: 'Test Week', keywords: ['test', 'quiz', 'midterm', 'assessment'] },
];

function detectEvent(trackers) {
  const allDeadlines = trackers.flatMap(t => t.deadlines || []).join(' ').toLowerCase();
  return ACADEMIC_EVENTS.find(e => e.keywords.some(k => allDeadlines.includes(k))) || null;
}

export default function AcademicPressureMap({ trackers }) {
  const last21 = useMemo(() => {
    const cutoff = subDays(new Date(), 21);
    cutoff.setHours(0, 0, 0, 0);
    return [...trackers]
      .filter(t => t.date && new Date(t.date + 'T00:00:00') >= cutoff)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [trackers]);

  const chartData = last21.map(t => ({
    date: format(new Date(t.date + 'T12:00:00'), 'MMM d'),
    pressure: t.pressure_score || 0,
    mood: t.mood_score || 0,
    sleep: t.sleep_hours || 0,
    study: t.study_hours || 0,
  }));

  const detectedEvent = detectEvent(last21);

  const peakPressureDays = last21.filter(t => (t.pressure_score || 0) >= 8);
  const avgPressure = last21.length ? (last21.reduce((s, t) => s + (t.pressure_score || 0), 0) / last21.length).toFixed(1) : null;
  const avgSleep = last21.length ? (last21.reduce((s, t) => s + (t.sleep_hours || 0), 0) / last21.length).toFixed(1) : null;

  // Insight: when pressure is high, does sleep drop?
  const sleepPressureLink = (() => {
    const highPressureDays = last21.filter(t => (t.pressure_score || 0) >= 7);
    const lowPressureDays = last21.filter(t => (t.pressure_score || 0) <= 4);
    if (highPressureDays.length < 2 || lowPressureDays.length < 2) return null;
    const avgSleepHigh = highPressureDays.reduce((s, t) => s + (t.sleep_hours || 0), 0) / highPressureDays.length;
    const avgSleepLow = lowPressureDays.reduce((s, t) => s + (t.sleep_hours || 0), 0) / lowPressureDays.length;
    if (avgSleepHigh < avgSleepLow - 0.7) return `On high-stress days, you sleep ~${(avgSleepLow - avgSleepHigh).toFixed(1)}h less.`;
    return null;
  })();

  if (last21.length < 3) return null;

  return (
    <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <WinEmoji emoji="🗺️" size={16} className="inline-block align-middle" /> Academic Pressure Map
          </CardTitle>
          {detectedEvent && (
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium">
              {detectedEvent.name} detected
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400">Stress, sleep & mood patterns over 21 days</p>
      </CardHeader>
      <CardContent>
        <div className="h-36 mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="pressureGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} interval={3} />
              <YAxis domain={[0, 10]} hide />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                formatter={(v, name) => [v, name === 'pressure' ? <span className="inline-flex items-center gap-1"><WinEmoji emoji="🔴" size={10} className="inline-block align-middle" /> Pressure</span> : <span className="inline-flex items-center gap-1"><WinEmoji emoji="🔵" size={10} className="inline-block align-middle" /> Mood</span>]}
              />
              <ReferenceLine y={7} stroke="#f43f5e" strokeDasharray="3 3" strokeOpacity={0.4} />
              <Area type="monotone" dataKey="pressure" stroke="#f43f5e" strokeWidth={2} fill="url(#pressureGrad)" dot={false} />
              <Area type="monotone" dataKey="mood" stroke="#6366f1" strokeWidth={2} fill="url(#moodGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-rose-50 rounded-lg p-2 text-center">
            <p className="text-xs text-rose-400 mb-0.5">Avg Stress</p>
            <p className="font-bold text-rose-600">{avgPressure}/10</p>
          </div>
          <div className="bg-indigo-50 rounded-lg p-2 text-center">
            <p className="text-xs text-indigo-400 mb-0.5">Peak Days</p>
            <p className="font-bold text-indigo-600">{peakPressureDays.length}</p>
          </div>
          <div className="bg-sky-50 rounded-lg p-2 text-center">
            <p className="text-xs text-sky-400 mb-0.5">Avg Sleep</p>
            <p className="font-bold text-sky-600">{avgSleep}h</p>
          </div>
        </div>

        {/* Insights */}
        <div className="space-y-2">
          {sleepPressureLink && (
            <div className="bg-amber-50 rounded-lg p-3 text-xs text-amber-800 flex items-start gap-2">
              <WinEmoji emoji="😴" size={14} className="inline-block align-middle flex-shrink-0" />
              <span>{sleepPressureLink}</span>
            </div>
          )}
          {peakPressureDays.length >= 3 && (
            <div className="bg-rose-50 rounded-lg p-3 text-xs text-rose-800 flex items-start gap-2">
              <WinEmoji emoji="📈" size={14} className="inline-block align-middle flex-shrink-0" />
              <span>You've had {peakPressureDays.length} high-stress days recently. This is worth paying attention to — your body is sending signals.</span>
            </div>
          )}
          {detectedEvent && (
            <div className="bg-violet-50 rounded-lg p-3 text-xs text-violet-800 flex items-start gap-2">
              <WinEmoji emoji="🎓" size={14} className="inline-block align-middle flex-shrink-0" />
              <span>Looks like {detectedEvent.name} might be coming up. Extra pressure during this time is totally normal — but so is taking breaks.</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}