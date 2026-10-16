import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { CalendarDays } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { buildWeeklyRhythm } from '@/lib/weeklyRhythm';

const BAR_COLOR = '#7c3aed';
const HARD_COLOR = '#f59e0b';

export default function WeeklyRhythm({ trackers = [] }) {
  const { days, insights, ready, loggedDays } = useMemo(
    () => buildWeeklyRhythm(trackers),
    [trackers]
  );

  const hardestDay = useMemo(() => {
    const sampled = days.filter(d => d.mood !== null && d.samples >= 2);
    if (sampled.length < 3) return null;
    return sampled.reduce((worst, d) => (d.mood < worst.mood ? d : worst)).day;
  }, [days]);

  const chartData = days.map(d => ({
    name: d.short,
    full: d.name,
    mood: d.mood === null ? null : Number(d.mood.toFixed(1)),
    pressure: d.pressure === null ? null : Number(d.pressure.toFixed(1)),
    sleep: d.sleep === null ? null : Number(d.sleep.toFixed(1)),
  }));

  return (
    <Card className="border-0 shadow-md bg-white/80">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-primary" />
          Your Weekly Rhythm
        </CardTitle>
        <p className="text-xs text-slate-500">
          Average mood per day of the week, from your last {loggedDays} check-ins
        </p>
      </CardHeader>
      <CardContent>
        {!ready ? (
          <div className="text-center py-6">
            <WinEmoji emoji="🗓️" size={32} className="inline-block align-middle" />
            <p className="text-sm text-slate-600 mt-2">
              Keep checking in — once you've logged about a week we'll show which days run lighter or heavier for you.
            </p>
          </div>
        ) : (
          <>
            <div className="h-[170px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 10]} ticks={[0, 5, 10]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(124, 58, 237, 0.06)' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-slate-100 text-xs">
                          <p className="font-semibold text-slate-700 mb-1">{d.full}</p>
                          <p className="text-slate-600">Mood: <strong>{d.mood ?? '—'}/10</strong></p>
                          <p className="text-slate-600">Pressure: <strong>{d.pressure ?? '—'}/10</strong></p>
                          <p className="text-slate-600">Sleep: <strong>{d.sleep ?? '—'}h</strong></p>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="mood" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={days[i].day === hardestDay ? HARD_COLOR : BAR_COLOR}
                        fillOpacity={entry.mood === null ? 0 : 1}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 space-y-2">
              {insights.length > 0 ? insights.map((insight, i) => (
                <div key={i} className="flex gap-2 p-3 bg-slate-50 rounded-lg">
                  <WinEmoji emoji={insight.emoji} size={16} className="inline-block align-middle flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700 leading-relaxed">{insight.text}</p>
                </div>
              )) : (
                <p className="text-xs text-slate-500 text-center py-2">
                  Keep checking in — once there's a little more data we'll call out your patterns here.
                </p>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}