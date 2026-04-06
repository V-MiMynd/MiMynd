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

function analyzeTrend(trackers) {
  if (trackers.length < 3) return null;
  const recent = [...trackers].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const avgPressure = recent.reduce((s, t) => s + (t.pressure_score || 5), 0) / recent.length;
  const avgMood = recent.reduce((s, t) => s + (t.mood_score || 5), 0) / recent.length;
  const avgSleep = recent.filter(t => t.sleep_hours).reduce((s, t) => s + t.sleep_hours, 0) / (recent.filter(t => t.sleep_hours).length || 1);

  // Check for rising pressure trend
  const pressureTrend = recent.length >= 3
    ? (recent[0].pressure_score || 5) - (recent[recent.length - 1].pressure_score || 5)
    : 0;
  const moodTrend = recent.length >= 3
    ? (recent[0].mood_score || 5) - (recent[recent.length - 1].mood_score || 5)
    : 0;

  const riskScore = (avgPressure / 10) * 0.5 + ((10 - avgMood) / 10) * 0.3 + (pressureTrend > 0 ? 0.2 : 0);

  if (riskScore < 0.45) return null; // No warning needed

  const triggers = [];
  if (avgPressure >= 7) triggers.push(`Pressure averaging ${avgPressure.toFixed(1)}/10`);
  if (pressureTrend > 1.5) triggers.push('Pressure rising over past days');
  if (moodTrend < -1.5) triggers.push('Mood dipping recently');
  if (avgSleep < 6.5) triggers.push(`Low sleep avg (${avgSleep.toFixed(1)}h)`);

  const level = riskScore >= 0.65 ? 'high' : 'moderate';

  // Pick 2 relevant tools
  const suggestedTools = avgSleep < 6.5
    ? [LOW_EFFORT_TOOLS[0], LOW_EFFORT_TOOLS[3]]
    : avgPressure >= 7
    ? [LOW_EFFORT_TOOLS[0], LOW_EFFORT_TOOLS[2]]
    : [LOW_EFFORT_TOOLS[1], LOW_EFFORT_TOOLS[0]];

  return { level, triggers, suggestedTools, avgPressure, avgMood };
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
        <Card className={`border-0 shadow-lg overflow-hidden ${isHigh ? 'bg-gradient-to-br from-red-50 to-orange-50' : 'bg-gradient-to-br from-amber-50 to-yellow-50'}`}>
          <div className={`h-1 ${isHigh ? 'bg-gradient-to-r from-red-400 to-orange-500' : 'bg-gradient-to-r from-amber-400 to-yellow-500'}`} />
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isHigh ? 'text-red-500' : 'text-amber-500'}`} />
                <div>
                  <h3 className={`font-bold text-sm ${isHigh ? 'text-red-800' : 'text-amber-800'}`}>
                    {isHigh ? '⚠️ Burnout Risk Detected' : '📈 Pressure Building Up'}
                  </h3>
                  <p className={`text-xs mt-0.5 ${isHigh ? 'text-red-600' : 'text-amber-700'}`}>
                    {isHigh ? 'Your trends suggest you may be approaching burnout.' : 'Catching this early — here\'s what can help.'}
                  </p>
                </div>
              </div>
              <button onClick={() => setDismissed(true)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Triggers */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {warning.triggers.map((t, i) => (
                <span key={i} className={`text-xs px-2 py-0.5 rounded-full font-medium ${isHigh ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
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

            <div className={`mt-3 text-center text-xs ${isHigh ? 'text-red-500' : 'text-amber-600'}`}>
              <TrendingUp className="w-3 h-3 inline mr-1" />
              Based on your last {Math.min(trackers.length, 5)} check-ins
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}