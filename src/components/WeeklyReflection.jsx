import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { subDays, format } from 'date-fns';
import { Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

function buildReflection(trackers, journals) {
  if (trackers.length === 0) return null;

  const avgMood = (trackers.reduce((s, t) => s + (t.mood_score || 5), 0) / trackers.length).toFixed(1);
  const avgPressure = (trackers.reduce((s, t) => s + (t.pressure_score || 5), 0) / trackers.length).toFixed(1);
  const avgSleep = (trackers.reduce((s, t) => s + (t.sleep_hours || 6), 0) / trackers.length).toFixed(1);
  const avgStudy = (trackers.reduce((s, t) => s + (t.study_hours || 0), 0) / trackers.length).toFixed(1);

  const sentences = [];

  // Mood summary
  if (avgMood >= 7) sentences.push(`Your mood averaged ${avgMood}/10 — a solid week emotionally.`);
  else if (avgMood >= 5) sentences.push(`Your mood hovered around ${avgMood}/10 — a middle-of-the-road week.`);
  else sentences.push(`Your mood averaged ${avgMood}/10 — it was a rough one. That's valid.`);

  // Sleep insight
  if (avgSleep >= 8) sentences.push(`You slept around ${avgSleep} hours on average — your body got what it needed.`);
  else if (avgSleep >= 6.5) sentences.push(`You averaged ${avgSleep}h of sleep, which is okay but leaves some room for rest.`);
  else sentences.push(`Sleep averaged ${avgSleep}h — below what most people need to feel their best. Worth looking at.`);

  // Pressure vs mood link
  if (avgPressure >= 7 && avgMood < 6) {
    sentences.push(`High pressure (${avgPressure}/10) lined up with lower mood — that pattern makes sense. Stress takes a toll.`);
  } else if (avgPressure >= 7 && avgMood >= 6) {
    sentences.push(`Even with ${avgPressure}/10 pressure, your mood held up. That's resilience in action.`);
  } else if (avgPressure < 5) {
    sentences.push(`It was a relatively low-pressure week — a good time to recover and recharge.`);
  }

  // Study context
  if (avgStudy >= 5) {
    sentences.push(`You studied around ${avgStudy}h/day — a heavy workload. Make sure you're also resting, not just grinding.`);
  }

  // Journal note
  if (journals.length >= 3) {
    sentences.push(`You journaled ${journals.length} times — writing things out tends to help more than we expect.`);
  }

  // Closing
  const closings = [
    'Next week, one small thing: notice what helps you feel even slightly better.',
    'Be a little kinder to yourself going into next week.',
    'Whatever happened — you showed up. That matters.',
  ];
  sentences.push(closings[Math.floor(Date.now() / (7 * 86400000)) % closings.length]);

  return { sentences, avgMood, avgPressure, avgSleep, avgStudy, days: trackers.length };
}

export default function WeeklyReflection({ trackers, journals = [] }) {
  const [expanded, setExpanded] = useState(false);

  const reflection = useMemo(() => {
    const cutoff = subDays(new Date(), 7);
    cutoff.setHours(0, 0, 0, 0);
    const weekTrackers = trackers.filter(t => t.date && new Date(t.date + 'T00:00:00') >= cutoff);
    const weekJournals = journals.filter(j => j.created_date && new Date(j.created_date) >= cutoff);
    return buildReflection(weekTrackers, weekJournals);
  }, [trackers, journals]);

  if (!reflection || reflection.days < 2) return null;

  return (
    <Card className="border-0 shadow-md bg-gradient-to-br from-violet-50 to-indigo-50">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-violet-700 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Weekly Reflection
          </CardTitle>
          <span className="text-xs text-violet-400">{reflection.days} days tracked</span>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-700 leading-relaxed mb-3">
          {reflection.sentences[0]}
        </p>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden' }}
              className="space-y-2 mb-3"
            >
              {reflection.sentences.slice(1).map((s, i) => (
                <p key={i} className="text-sm text-slate-600 leading-relaxed">{s}</p>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setExpanded(e => !e)}
          className="text-xs text-violet-500 hover:text-violet-700 font-medium underline underline-offset-2"
        >
          {expanded ? 'Show less' : 'Read full reflection'}
        </button>
      </CardContent>
    </Card>
  );
}