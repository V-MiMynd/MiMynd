import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { format, subDays, parseISO } from 'date-fns';
import WinEmoji from '@/components/WinEmoji';

export default function MoodPressureChart({ trackers }) {
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const date = format(subDays(new Date(), 29 - i), 'yyyy-MM-dd');
    const entry = trackers.find(t => t.date === date);
    return {
      label: format(subDays(new Date(), 29 - i), 'MMM d'),
      mood: entry?.mood_score ?? null,
      pressure: entry?.pressure_score ?? null,
    };
  }).filter(d => d.mood !== null || d.pressure !== null);

  if (last30.length < 3) {
    return (
      <p className="text-sm text-slate-400 text-center py-6">
        Track at least 3 days to see your 30-day trend.
      </p>
    );
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white border border-slate-100 rounded-xl shadow-lg px-3 py-2 text-xs">
        <p className="font-semibold text-slate-600 mb-1">{label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ color: p.color }} className="inline-flex items-center gap-1">
            {p.name === 'mood' ? <><WinEmoji emoji="😊" size={12} className="inline-block align-middle" /> Mood</> : <><WinEmoji emoji="🌩️" size={12} className="inline-block align-middle" /> Pressure</>}: {p.value}/10
          </p>
        ))}
      </div>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={last30} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
          interval={Math.floor(last30.length / 5)}
          tickLine={false}
        />
        <YAxis domain={[1, 10]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={v => <span className="text-xs text-slate-500 inline-flex items-center gap-1">{v === 'mood' ? <><WinEmoji emoji="😊" size={12} className="inline-block align-middle" /> Mood</> : <><WinEmoji emoji="🌩️" size={12} className="inline-block align-middle" /> Pressure</>}</span>}
          iconType="circle"
          iconSize={8}
        />
        <Line
          type="monotone" dataKey="mood" stroke="#6366f1" strokeWidth={2}
          dot={false} connectNulls activeDot={{ r: 4, fill: '#6366f1' }}
        />
        <Line
          type="monotone" dataKey="pressure" stroke="#f43f5e" strokeWidth={2}
          dot={false} connectNulls activeDot={{ r: 4, fill: '#f43f5e' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}