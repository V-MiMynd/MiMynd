import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line, ComposedChart } from 'recharts';
import { format, subDays, isSameDay, parseISO } from 'date-fns';

const moodValues = { struggling: 1, low: 2, okay: 3, good: 4, great: 5 };
const moodLabels = { 1: 'Struggling', 2: 'Low', 3: 'Okay', 4: 'Good', 5: 'Great' };

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white rounded-lg shadow-md p-2.5 text-xs border border-slate-100">
        <p className="font-semibold text-slate-700 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name}: {p.name === 'Mood' ? (moodLabels[Math.round(p.value)] || p.value) : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function MoodChart({ entries = [], trackers = [] }) {
  const last7 = Array.from({ length: 7 }, (_, i) => subDays(new Date(), 6 - i));

  const data = last7.map(day => {
    const label = format(day, 'EEE');
    const dateStr = format(day, 'yyyy-MM-dd');

    // Mood entries average
    const dayMoodEntries = entries.filter(e => isSameDay(parseISO(e.created_date), day));
    const avgMoodEntry = dayMoodEntries.length > 0
      ? dayMoodEntries.reduce((s, e) => s + (moodValues[e.mood] || 3), 0) / dayMoodEntries.length
      : null;

    // Tracker data
    const trackerEntry = trackers.find(t => t.date === dateStr);
    const trackerMood = trackerEntry ? trackerEntry.mood_score / 2 : null; // scale 1-10 → 0.5-5

    const mood = avgMoodEntry ?? trackerMood;
    const pressure = trackerEntry ? Math.round(((10 - trackerEntry.pressure_score) / 2) * 10) / 10 : null;

    return { label, mood: mood ? Math.round(mood * 10) / 10 : null, pressure, hasData: mood !== null };
  });

  const hasAnyData = data.some(d => d.hasData);
  if (!hasAnyData) return <p className="text-sm text-slate-400 text-center py-4">No data yet for this week</p>;

  return (
    <div>
      <ResponsiveContainer width="100%" height={160}>
        <ComposedChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#818cf8" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]}
            tickFormatter={v => moodLabels[v]?.[0] || ''}
            tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="mood" name="Mood" stroke="#818cf8" fill="url(#moodGrad)" strokeWidth={2.5} connectNulls dot={{ r: 3, fill: '#818cf8', strokeWidth: 0 }} activeDot={{ r: 5 }} />
          {data.some(d => d.pressure !== null) && (
            <Line type="monotone" dataKey="pressure" name="Ease" stroke="#34d399" strokeWidth={2} strokeDasharray="4 2" dot={false} connectNulls />
          )}
        </ComposedChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-4 mt-1 justify-center">
        <div className="flex items-center gap-1"><span className="w-3 h-0.5 bg-indigo-400 inline-block rounded" /><span className="text-xs text-slate-500">Mood</span></div>
        <div className="flex items-center gap-1"><span className="w-3 h-0.5 bg-emerald-400 inline-block rounded border-dashed" /><span className="text-xs text-slate-500">Ease (inverse stress)</span></div>
      </div>
    </div>
  );
}