import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { format, subDays, parseISO } from 'date-fns';

export default function ProgressOverTime({ trackers = [] }) {
  const [days, setDays] = useState(14);

  const calcBurnout = (t) => Math.max(0, ((t.pressure_score || 5) * 2 - (t.mood_score || 5)) / 2);

  const cutoff = subDays(new Date(), days);
  const filtered = [...trackers]
    .filter(t => t.date && parseISO(t.date) >= cutoff)
    .sort((a, b) => a.date.localeCompare(b.date));

  const chartData = filtered.map(t => ({
    date: format(parseISO(t.date), 'MMM d'),
    burnout: Math.round(calcBurnout(t) * 10) / 10,
    mood: t.mood_score || null,
  }));

  let change = null;
  if (chartData.length >= 2) {
    const first = chartData[0].burnout;
    const last = chartData[chartData.length - 1].burnout;
    if (first > 0) change = Math.round(((last - first) / first) * 100);
  }

  // Sleep correlation insight
  const withSleep = filtered.filter(t => t.sleep_hours > 0);
  let sleepInsight = null;
  if (withSleep.length >= 4) {
    const lowSleep = withSleep.filter(t => t.sleep_hours < 6.5).map(calcBurnout);
    const goodSleep = withSleep.filter(t => t.sleep_hours >= 7).map(calcBurnout);
    if (lowSleep.length >= 2 && goodSleep.length >= 2) {
      const lowAvg = lowSleep.reduce((s, v) => s + v, 0) / lowSleep.length;
      const goodAvg = goodSleep.reduce((s, v) => s + v, 0) / goodSleep.length;
      const diff = Math.round((lowAvg - goodAvg) * 10) / 10;
      if (diff > 1) sleepInsight = `On nights with <6.5h sleep, your burnout is ${diff} pts higher on average.`;
    }
  }

  if (chartData.length < 3) {
    return (
      <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
        <CardContent className="p-5 text-center">
          <p className="text-slate-400 text-sm">Track at least 3 days to see progress trends</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-slate-600">Progress Over Time</CardTitle>
          <div className="flex gap-1">
            {[7, 14, 30].map(w => (
              <Button key={w} size="sm" variant={days === w ? "default" : "outline"}
                onClick={() => setDays(w)}
                className={`h-6 px-2 text-xs ${days === w ? 'bg-indigo-500 text-white border-0' : ''}`}>
                {w}d
              </Button>
            ))}
          </div>
        </div>
        {change !== null && (
          <div className={`flex items-center gap-1 text-xs mt-1 font-medium ${change < -5 ? 'text-green-600' : change > 5 ? 'text-red-500' : 'text-slate-500'}`}>
            {change < -5 ? <TrendingDown className="w-3 h-3" /> : change > 5 ? <TrendingUp className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
            Burnout {change < 0 ? 'down' : change > 0 ? 'up' : 'unchanged'} {Math.abs(change)}% over this period
          </div>
        )}
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 9 }} />
            <YAxis domain={[0, 10]} tick={{ fontSize: 9 }} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: 'none', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }} />
            <Line type="monotone" dataKey="burnout" stroke="#818cf8" strokeWidth={2} dot={false} name="Burnout" />
            <Line type="monotone" dataKey="mood" stroke="#34d399" strokeWidth={2} dot={false} name="Mood" />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex gap-3 mt-2 mb-1">
          <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-indigo-400 rounded" /><span className="text-xs text-slate-500">Burnout</span></div>
          <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-emerald-400 rounded" /><span className="text-xs text-slate-500">Mood</span></div>
        </div>
        {sleepInsight && (
          <div className="mt-2 p-2 bg-indigo-50 rounded-lg">
            <p className="text-xs text-indigo-700 inline-flex items-start gap-1"><WinEmoji emoji="💡" size={12} className="inline-block align-middle" /> {sleepInsight}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}