import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, TrendingUp, X, ChevronRight, Zap, Moon, Brain, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const LOW_EFFORT_TOOLS = [
  { id: 'box-breathing', label: 'Box Breathing', desc: '4 min · Instant calm', icon: Wind, color: 'from-sky-400 to-blue-500' },
  { id: '5-4-3-2-1-grounding', label: '5-4-3-2-1 Grounding', desc: '3 min · Reduces overwhelm', icon: Brain, color: 'from-violet-400 to-purple-500' },
  { id: 'progressive-relaxation', label: 'Muscle Relaxation', desc: '5 min · Releases tension', icon: Zap, color: 'from-emerald-400 to-teal-500' },
  { id: 'sleep-hygiene', label: 'Sleep Hygiene Tip', desc: '1 min · Tonight habit', icon: Moon, color: 'from-indigo-400 to-purple-500' },
];

// Same wellness score formula as RecoveryScore
function calcWellnessScore(t) {
  const mood = (t.mood_score || 5) / 10;
  const sleep = Math.min((t.sleep_hours || 6) / 9, 1);
  const pressure = 1 - (t.pressure_score || 5) / 10;
  return Math.round((mood * 0.4 + sleep * 0.35 + pressure * 0.25) * 100);
}

function analyzeTrend(trackers) {
  const now = new Date();
  const cutoff7 = new Date(now); cutoff7.setDate(now.getDate() - 7); cutoff7.setHours(0, 0, 0, 0);
  const cutoff14 = new Date(now); cutoff14.setDate(now.getDate() - 14); cutoff14.setHours(0, 0, 0, 0);

  const thisWeek = trackers.filter(t => t.date && new Date(t.date + 'T00:00:00') >= cutoff7);
  const lastWeek = trackers.filter(t => {
    const d = new Date(t.date + 'T00:00:00');
    return t.date && d >= cutoff14 && d < cutoff7;
  });

  if (thisWeek.length === 0) return null;

  const avgScore = Math.round(thisWeek.reduce((s, t) => s + calcWellnessScore(t), 0) / thisWeek.length);
  const prevScore = lastWeek.length > 0
    ? Math.round(lastWeek.reduce((s, t) => s + calcWellnessScore(t), 0) / lastWeek.length)
    : null;
  const diff = prevScore !== null ? avgScore - prevScore : 0;

  // Only show warning if wellness score is low or getting worse
  const isLowScore = avgScore < 55;
  const isGettingWorse = prevScore !== null && diff < -5;
  if (!isLowScore && !isGettingWorse) return null;

  const avgPressure = thisWeek.reduce((s, t) => s + (t.pressure_score || 5), 0) / thisWeek.length;
  const avgMood = thisWeek.reduce((s, t) => s + (t.mood_score || 5), 0) / thisWeek.length;
  const avgSleep = thisWeek.filter(t => t.sleep_hours).reduce((s, t) => s + t.sleep_hours, 0) / (thisWeek.filter(t => t.sleep_hours).length || 1);

  const triggers = [];
  if (avgPressure >= 7) triggers.push(`Pressure averaging ${avgPressure.toFixed(1)}/10`);
  if (isGettingWorse) triggers.push(`Score down ${Math.abs(diff)} pts from last week`);
  if (avgMood < 5) triggers.push('Mood below baseline this week');
  if (avgSleep < 6.5) triggers.push(`Low sleep avg (${avgSleep.toFixed(1)}h)`);

  // level aligns with RecoveryScore: score < 35 = high, 35–55 = moderate
  const level = avgScore < 35 ? 'high' : 'moderate';

  const suggestedTools = avgSleep < 6.5
    ? [LOW_EFFORT_TOOLS[0], LOW_EFFORT_TOOLS[3]]
    : avgPressure >= 7
    ? [LOW_EFFORT_TOOLS[0], LOW_EFFORT_TOOLS[2]]
    : [LOW_EFFORT_TOOLS[1], LOW_EFFORT_TOOLS[0]];

  return { level, triggers, suggestedTools, avgScore, diff };
}

export default function BurnoutWarningCard({ trackers }) {
  const [dismissed, setDismissed] = useState(false);
  const warning = useMemo(() => analyzeTrend(trackers), [trackers]);

  if (!warning || dismissed) return null;

  const isHigh = warning.level === 'high';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
      >
        <Card className="border-0 shadow-lg overflow-hidden bg-accent/40">
          <div className="h-1 bg-primary" />
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-primary" />
                <div>
                  <h3 className="font-bold text-sm text-foreground">
                    {isHigh ? '⚠️ Struggling — Support Needed' : '📈 Getting Worse — Catch It Early'}
                  </h3>
                  <p className="text-xs mt-0.5 text-muted-foreground">
                    {isHigh
                      ? `Wellness score is ${warning.avgScore}/100 — your lowest range. Small steps matter.`
                      : `Score dropped ${Math.abs(warning.diff > 0 ? 0 : warning.diff)} pts — here's what can help before it compounds.`}
                  </p>
                </div>
              </div>
              <button onClick={() => setDismissed(true)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Triggers */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {warning.triggers.map((t, i) => (
                <span key={i} className="text-xs px-2 py-0.5 rounded-full font-medium bg-primary/10 text-primary">
                  {t}
                </span>
              ))}
            </div>

            {/* Suggested tools */}
            <p className="text-xs font-semibold text-slate-600 mb-2">Try one of these right now:</p>
            <div className="space-y-2">
              {warning.suggestedTools.map(tool => {
                const Icon = tool.icon;
                return (
                  <Link key={tool.id} to={`${createPageUrl('CopingMechanisms')}?tool=${tool.id}`} className="block">
                    <div className="flex items-center gap-3 p-2.5 bg-white rounded-xl shadow-sm hover:shadow-md transition-all">
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${tool.color} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-700">{tool.label}</p>
                        <p className="text-xs text-slate-400">{tool.desc}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300" />
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 text-center text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 inline mr-1" />
              Based on your past 7 days · same scale as Recovery Score
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}