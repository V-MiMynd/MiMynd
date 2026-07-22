import React, { useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from 'lucide-react';
import { parseISO, format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import WinEmoji from '@/components/WinEmoji';

const PROACTIVE_TOOL_LABELS = {
  'gratitude-journaling': 'Gratitude Journal',
  'get-outside': 'Get Outside',
  'movement-boost': 'Movement',
  'micro-connections': 'Micro-Connections',
  'meditation-mindfulness': 'Meditation',
  'box-breathing': 'Box Breathing',
  'self-compassion-break': 'Self-Compassion',
};

export default function PredictiveBurnout({ trackers = [] }) {
  const calcBurnout = (t) => Math.max(0, ((t.pressure_score || 5) * 2 - (t.mood_score || 5)) / 2);

  const sorted = useMemo(() =>
    [...trackers].sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [trackers]
  );

  const analysis = useMemo(() => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    threeDaysAgo.setHours(0, 0, 0, 0);
    const recent = sorted.filter(t => new Date(t.date + 'T00:00:00') >= threeDaysAgo);
    if (recent.length < 3) return null;

    const burnouts = recent.map(calcBurnout);

    const risingStreak = burnouts[0] > burnouts[1] && burnouts[1] > burnouts[2];
    const sleepEntries = recent.filter(t => t.sleep_hours > 0);
    const avgSleep = sleepEntries.length > 0
      ? sleepEntries.reduce((s, t) => s + t.sleep_hours, 0) / sleepEntries.length : 7;
    const avgPressure = recent.reduce((s, t) => s + (t.pressure_score || 5), 0) / recent.length;
    // Compare against entries older than 3 days if available
    const olderEntries = sorted.filter(t => new Date(t.date + 'T00:00:00') < threeDaysAgo);
    const oldAvgPressure = olderEntries.length > 0
      ? olderEntries.reduce((s, t) => s + (t.pressure_score || 5), 0) / olderEntries.length : avgPressure;
    const pressureSpike = avgPressure - oldAvgPressure > 2;
    const lowSleepHighStress = avgSleep < 6.5 && avgPressure > 6;

    const riskScore = (risingStreak ? 2 : 0) + (lowSleepHighStress ? 2 : 0) + (pressureSpike ? 1 : 0);

    // Pattern: stressed on specific days — use last 3 entries only
    const dayMap = {};
    recent.forEach(t => {
      if (!t.date) return;
      try {
        const day = format(parseISO(t.date), 'EEEE');
        if (!dayMap[day]) dayMap[day] = [];
        dayMap[day].push(calcBurnout(t));
      } catch {}
    });
    const stressyDays = Object.entries(dayMap)
      .filter(([, vals]) => vals.length >= 1)
      .map(([day, vals]) => ({ day, avg: vals.reduce((s, v) => s + v, 0) / vals.length }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 2)
      .filter(d => d.avg > 5.5);

    const reasons = [];
    if (risingStreak) reasons.push('Burnout rising over the past 3 days');
    if (lowSleepHighStress) reasons.push('Low sleep + high pressure detected');
    if (pressureSpike) reasons.push('Academic pressure spiked recently');

    return { riskScore, reasons, stressyDays, risingStreak, lowSleepHighStress };
  }, [sorted]);

  if (!analysis) return null;

  const { riskScore, reasons, stressyDays } = analysis;
  const showWarning = riskScore >= 3;

  if (!showWarning && stressyDays.length === 0) return null;

  return (
    <div className="space-y-3">
      {showWarning && (
        <Card className="border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-800 text-sm">Higher burnout risk detected</p>
                <p className="text-xs text-amber-700 mt-0.5">{reasons.join(' · ')}</p>
              </div>
            </div>
            <p className="text-xs text-amber-600 mb-2 font-medium">Proactive tools to try now:</p>
            <div className="flex flex-wrap gap-1">
              {Object.entries(PROACTIVE_TOOL_LABELS).slice(0, 4).map(([id, label]) => (
                <Link key={id} to={createPageUrl('CopingMechanisms')}
                  className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full font-medium hover:bg-amber-200 transition-colors">
                  {label}
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {stressyDays.length > 0 && (
        <Card className="border-0 shadow-sm bg-indigo-50/70">
          <CardContent className="p-3">
            <p className="text-xs font-semibold text-indigo-700 mb-1 inline-flex items-center gap-1"><WinEmoji emoji="📊" size={12} className="inline-block align-middle" /> Pattern Awareness</p>
            {stressyDays.map(({ day, avg }) => (
              <p key={day} className="text-xs text-indigo-600">
                You tend to feel more stressed on <strong>{day}s</strong> (avg burnout {(Math.round(avg * 10) / 10)}/10)
              </p>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}