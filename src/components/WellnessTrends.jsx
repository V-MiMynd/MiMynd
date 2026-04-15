import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { TrendingUp, Moon, Brain } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart, ComposedChart
} from 'recharts';
import { format, subDays } from 'date-fns';

// Linear regression: adds a `${key}_trend` field to each data point
function addTrendLine(data, key) {
  const valid = data.map((d, i) => ({ i, v: d[key] })).filter(d => d.v !== null);
  if (valid.length < 2) return data;
  const n = valid.length;
  const sumX = valid.reduce((s, d) => s + d.i, 0);
  const sumY = valid.reduce((s, d) => s + d.v, 0);
  const sumXY = valid.reduce((s, d) => s + d.i * d.v, 0);
  const sumX2 = valid.reduce((s, d) => s + d.i * d.i, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return data.map((d, i) => ({ ...d, [`${key}_trend`]: parseFloat((slope * i + intercept).toFixed(2)) }));
}

function buildChartData(trackers, days) {
  const cutoff = subDays(new Date(), days);
  const filtered = trackers
    .filter(t => new Date(t.date + 'T12:00:00') >= cutoff)
    .sort((a, b) => a.date.localeCompare(b.date));

  let data = filtered.map(t => ({
    date: format(new Date(t.date + 'T12:00:00'), 'MMM d'),
    mood: t.mood_score ?? null,
    sleep: t.sleep_hours ?? null,
    stress: t.pressure_score ?? null,
  }));

  data = addTrendLine(data, 'mood');
  data = addTrendLine(data, 'sleep');
  data = addTrendLine(data, 'stress');
  return data;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-border rounded-lg shadow-md px-3 py-2 text-xs">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <span className="font-bold">{p.value?.toFixed(1)}</span>
        </p>
      ))}
    </div>
  );
};

export default function WellnessTrends({ trackers = [] }) {
  const [days, setDays] = useState(30);
  const data = buildChartData(trackers, days);

  if (trackers.length === 0) {
    return (
      <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
        <CardContent className="p-8 text-center">
          <TrendingUp className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No tracker data yet. Start your daily tracker to see trends.</p>
        </CardContent>
      </Card>
    );
  }

  const tabs = [
    { label: '7d', value: 7 },
    { label: '14d', value: 14 },
    { label: '30d', value: 30 },
  ];

  return (
    <div className="space-y-4">
      {/* Header + day selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Wellness Trends</h3>
        </div>
        <div className="flex gap-1 bg-secondary rounded-lg p-0.5">
          {tabs.map(t => (
            <button
              key={t.value}
              onClick={() => setDays(t.value)}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all ${
                days === t.value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mood Trend */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-semibold text-muted-foreground flex items-center gap-2 uppercase tracking-wide">
              😊 Mood Score
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={140}>
              <ComposedChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="mood" name="Mood" stroke="hsl(var(--primary))" strokeWidth={1.5} strokeOpacity={0.5} fill="url(#moodGrad)" dot={false} connectNulls />
                <Line type="monotone" dataKey="mood_trend" name="Trend" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} legendType="none" tooltipType="none" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Sleep Trend */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-semibold text-muted-foreground flex items-center gap-2 uppercase tracking-wide">
              <Moon className="w-3.5 h-3.5" /> Sleep Hours
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={140}>
              <ComposedChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis domain={[0, 12]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="sleep" name="Sleep (hrs)" stroke="#6366f1" strokeWidth={1.5} strokeOpacity={0.5} fill="url(#sleepGrad)" dot={false} connectNulls />
                <Line type="monotone" dataKey="sleep_trend" name="Trend" stroke="#6366f1" strokeWidth={2.5} dot={false} legendType="none" tooltipType="none" />
              </ComposedChart>
            </ResponsiveContainer>
            {/* Reference line annotation */}
            <p className="text-xs text-muted-foreground text-center mt-1">Recommended: 7–9 hours</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stress Trend */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-semibold text-muted-foreground flex items-center gap-2 uppercase tracking-wide">
              <Brain className="w-3.5 h-3.5" /> Stress / Pressure
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={140}>
              <ComposedChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="stressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="stress" name="Stress" stroke="#f43f5e" strokeWidth={1.5} strokeOpacity={0.5} fill="url(#stressGrad)" dot={false} connectNulls />
                <Line type="monotone" dataKey="stress_trend" name="Trend" stroke="#f43f5e" strokeWidth={2.5} dot={false} legendType="none" tooltipType="none" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}