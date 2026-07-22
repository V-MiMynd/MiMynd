import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, TrendingUp, Shield, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { averageTrackersByDate, calcBurnoutScore, getBurnoutWeather } from '@/utils/trackerUtils';
import WinEmoji from '@/components/WinEmoji';

// Analytics page — numbers ARE allowed here
export default function BurnoutAnalysis({ trackers = [] }) {
  const averaged = averageTrackersByDate(trackers);
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  threeDaysAgo.setHours(0, 0, 0, 0);
  const recent = averaged
    .filter(t => new Date(t.date + 'T00:00:00') >= threeDaysAgo)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (recent.length < 3) {
    return (
      <Card className="border-0 shadow-md bg-slate-50">
        <CardContent className="p-6 text-center">
          <TrendingUp className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-semibold text-slate-600">Burnout Analysis</p>
          <p className="text-sm text-slate-400 mt-1">Not enough data — you need at least 3 logs from the past 3 days to see your burnout assessment.</p>
        </CardContent>
      </Card>
    );
  }

  const scores = recent.map(t => calcBurnoutScore(t));
  const avgScore = scores.reduce((s, v) => s + v, 0) / scores.length;
  const weather = getBurnoutWeather(avgScore);

  const avgMood = recent.reduce((s, t) => s + (t.mood_score || 5), 0) / recent.length;
  const avgPressure = recent.reduce((s, t) => s + (t.pressure_score || 5), 0) / recent.length;
  const avgSleep = recent.reduce((s, t) => s + (t.sleep_hours || 7), 0) / recent.length;
  const avgStudy = recent.reduce((s, t) => s + (t.study_hours || 0), 0) / recent.length;

  const factors = [];
  if (avgMood < 4) factors.push({ text: 'Low mood average', severity: 'high' });
  else if (avgMood < 6) factors.push({ text: 'Moderate mood concerns', severity: 'medium' });
  if (avgPressure > 7) factors.push({ text: 'High pressure levels', severity: 'high' });
  else if (avgPressure > 5) factors.push({ text: 'Elevated pressure', severity: 'medium' });
  if (avgSleep < 6) factors.push({ text: 'Insufficient sleep', severity: 'high' });
  else if (avgSleep < 7) factors.push({ text: 'Suboptimal sleep', severity: 'medium' });
  if (avgStudy > 10) factors.push({ text: 'Excessive study hours', severity: 'high' });

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
      <Card className="border-0 shadow-lg overflow-hidden">
        <div className={`h-3 bg-gradient-to-r ${weather.colorFrom.replace('from-', '')} to-transparent`} />
        <CardContent className="p-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="text-5xl"><WinEmoji emoji={weather.emoji} size={48} className="inline-block align-middle" /></div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-slate-800">{weather.label}</h3>
              <p className="text-sm text-slate-500 mt-0.5">Based on the past 3 days</p>
              <p className="text-sm text-slate-600 mt-1">{weather.desc}</p>
              {/* Score shown only on Analytics */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-slate-500 text-xs">Burnout Score</span>
                  <span className={`font-semibold text-xs ${weather.textColor}`}>{avgScore.toFixed(1)}/10</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(avgScore / 10) * 100}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-full bg-gradient-to-r from-indigo-400 to-violet-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Daily breakdown */}
          <div className="mb-4">
            <p className="text-xs font-semibold text-slate-500 mb-2">Last 3 entries</p>
            <div className="flex gap-1 items-end h-12">
              {[...recent].reverse().map((t, i) => {
                const s = calcBurnoutScore(t);
                const w = getBurnoutWeather(s);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                    <div
                      className={`w-full rounded-sm bg-gradient-to-t ${w.colorFrom} ${w.colorTo} opacity-80`}
                      style={{ height: `${Math.max(4, (s / 10) * 44)}px` }}
                    />
                    <span className="text-[9px] text-slate-400 inline-flex items-center justify-center"><WinEmoji emoji={w.emoji} size={11} className="inline-block align-middle" /></span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-sky-50 rounded-lg p-2.5 text-center">
              <p className="text-xs text-slate-500">Avg Sleep</p>
              <p className="font-bold text-slate-700">{avgSleep.toFixed(1)}h</p>
            </div>
            <div className="bg-indigo-50 rounded-lg p-2.5 text-center">
              <p className="text-xs text-slate-500">Avg Pressure</p>
              <p className="font-bold text-slate-700">{avgPressure.toFixed(1)}/10</p>
            </div>
          </div>

          {factors.length > 0 && (
            <div className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs font-semibold text-slate-600 mb-2">Contributing factors:</p>
              <div className="space-y-1.5">
                {factors.map((f, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${f.severity === 'high' ? 'bg-rose-400' : 'bg-amber-400'}`} />
                    <span className="text-xs text-slate-600">{f.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}