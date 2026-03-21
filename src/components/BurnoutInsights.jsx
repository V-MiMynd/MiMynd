import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb } from 'lucide-react';
import { getDay } from 'date-fns';
import { averageTrackersByDate, calcBurnoutScore } from '@/utils/trackerUtils';

export default function BurnoutInsights({ trackers = [], journals = [] }) {
  const averaged = averageTrackersByDate(trackers);

  // Require at least 3 days of data
  if (averaged.length < 3) return null;

  const insights = [];

  // 1. Monday stress
  const allAvgPressure = averaged.reduce((s, t) => s + (t.pressure_score || 5), 0) / averaged.length;
  const mondays = averaged.filter(t => getDay(new Date(t.date + 'T12:00:00')) === 1);
  if (mondays.length >= 1) {
    const mondayAvg = mondays.reduce((s, t) => s + (t.pressure_score || 5), 0) / mondays.length;
    if (mondayAvg >= allAvgPressure + 1) {
      insights.push({ text: 'Your stress increases most on Mondays.', emoji: '📅' });
    }
  }

  // 2. Low sleep → burnout increase next day
  const sorted = [...averaged].sort((a, b) => a.date.localeCompare(b.date));
  let lowSleepBurnoutCount = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if ((sorted[i].sleep_hours || 7) < 6) {
      const curr = calcBurnoutScore(sorted[i]);
      const next = calcBurnoutScore(sorted[i + 1]);
      if (curr > 0 && next >= curr * 1.2) lowSleepBurnoutCount++;
    }
  }
  if (lowSleepBurnoutCount >= 1) {
    insights.push({ text: 'Low sleep days increase your burnout score.', emoji: '😴' });
  }

  // 3. Journaling → lower burnout (if enough journal entries)
  if (journals.length >= 5 && averaged.length >= 5) {
    // Compare burnout on journal days vs non-journal days
    const journalDates = new Set(journals.map(j => j.created_date?.split('T')[0]).filter(Boolean));
    const journalDayBurnout = averaged.filter(t => journalDates.has(t.date)).map(calcBurnoutScore);
    const noJournalBurnout = averaged.filter(t => !journalDates.has(t.date)).map(calcBurnoutScore);
    if (journalDayBurnout.length > 0 && noJournalBurnout.length > 0) {
      const jAvg = journalDayBurnout.reduce((s, v) => s + v, 0) / journalDayBurnout.length;
      const nAvg = noJournalBurnout.reduce((s, v) => s + v, 0) / noJournalBurnout.length;
      if (jAvg < nAvg - 0.5) {
        insights.push({ text: 'Journaling lowers your burnout score.', emoji: '📝' });
      }
    }
  }

  // 4. Academic pressure spike
  const baseline = allAvgPressure;
  const recent3Pressure = averaged.slice(0, 3).reduce((s, t) => s + (t.pressure_score || 5), 0) / Math.min(3, averaged.length);
  if (recent3Pressure >= baseline * 1.3 && averaged.length >= 5) {
    insights.push({ text: 'Your academic stress rises during high-pressure weeks.', emoji: '📚' });
  }

  if (insights.length === 0) return null;

  return (
    <Card className="border-0 shadow-md bg-gradient-to-br from-violet-50 to-indigo-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-violet-500" />
          <h3 className="text-sm font-semibold text-slate-700">Burnout Insights</h3>
        </div>
        <div className="space-y-2">
          {insights.map((insight, i) => (
            <div key={i} className="flex items-start gap-2 bg-white/60 rounded-lg p-2.5">
              <span className="text-base">{insight.emoji}</span>
              <p className="text-xs text-slate-600 leading-relaxed">{insight.text}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}