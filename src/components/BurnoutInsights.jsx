import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { getDay } from 'date-fns';
import { averageTrackersByDate, calcBurnoutScore } from '@/utils/trackerUtils';

export default function BurnoutInsights({ trackers = [], journals = [] }) {
  const averaged = averageTrackersByDate(trackers);
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  threeDaysAgo.setHours(0, 0, 0, 0);
  const recent3 = averaged
    .filter(t => new Date(t.date + 'T00:00:00') >= threeDaysAgo)
    .sort((a, b) => b.date.localeCompare(a.date));

  // Require logs from the past 3 calendar days
  if (recent3.length < 3) return null;

  const insights = [];

  // 1. Monday stress — from last 3 entries
  const allAvgPressure = recent3.reduce((s, t) => s + (t.pressure_score || 5), 0) / recent3.length;
  const mondays = recent3.filter(t => getDay(new Date(t.date + 'T12:00:00')) === 1);
  if (mondays.length >= 1) {
    const mondayAvg = mondays.reduce((s, t) => s + (t.pressure_score || 5), 0) / mondays.length;
    if (mondayAvg >= allAvgPressure + 1) {
      insights.push({ text: 'Your stress increases most on Mondays.', emoji: '📅' });
    }
  }

  // 2. Low sleep → burnout increase next day — from last 3 entries
  const chronological = [...recent3].sort((a, b) => a.date.localeCompare(b.date));
  let lowSleepBurnoutCount = 0;
  for (let i = 0; i < chronological.length - 1; i++) {
    if ((chronological[i].sleep_hours || 7) < 6) {
      const curr = calcBurnoutScore(chronological[i]);
      const next = calcBurnoutScore(chronological[i + 1]);
      if (curr > 0 && next >= curr * 1.2) lowSleepBurnoutCount++;
    }
  }
  if (lowSleepBurnoutCount >= 1) {
    insights.push({ text: 'Low sleep days increase your burnout score.', emoji: '😴' });
  }

  // 3. Journaling → lower burnout — from last 3 entries
  if (journals.length >= 2) {
    const journalDates = new Set(journals.map(j => j.created_date?.split('T')[0]).filter(Boolean));
    const journalDayBurnout = recent3.filter(t => journalDates.has(t.date)).map(calcBurnoutScore);
    const noJournalBurnout = recent3.filter(t => !journalDates.has(t.date)).map(calcBurnoutScore);
    if (journalDayBurnout.length > 0 && noJournalBurnout.length > 0) {
      const jAvg = journalDayBurnout.reduce((s, v) => s + v, 0) / journalDayBurnout.length;
      const nAvg = noJournalBurnout.reduce((s, v) => s + v, 0) / noJournalBurnout.length;
      if (jAvg < nAvg - 0.5) {
        insights.push({ text: 'Journaling lowers your burnout score.', emoji: '📝' });
      }
    }
  }

  // 4. Academic pressure spike — compare first vs last of the 3 entries
  const oldestPressure = chronological[0]?.pressure_score || 5;
  const newestPressure = chronological[chronological.length - 1]?.pressure_score || 5;
  if (newestPressure >= oldestPressure * 1.3) {
    insights.push({ text: 'Your academic stress is rising across your recent entries.', emoji: '📚' });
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
              <WinEmoji emoji={insight.emoji} size={16} className="inline-block align-middle" />
              <p className="text-xs text-slate-600 leading-relaxed">{insight.text}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}