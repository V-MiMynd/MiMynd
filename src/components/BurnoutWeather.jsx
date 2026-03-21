import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { averageTrackersByDate, calcBurnoutScore, getBurnoutWeather, getEnergyWind, getStressCloud } from '@/utils/trackerUtils';

export default function BurnoutWeather({ trackers = [], showDetails = true }) {
  const [showExplanation, setShowExplanation] = useState(false);

  const averaged = averageTrackersByDate(trackers);
  const last3 = averaged.slice(0, 3);

  if (last3.length === 0) return null;

  const avgScore = last3.reduce((s, t) => s + calcBurnoutScore(t), 0) / last3.length;
  const weather = getBurnoutWeather(avgScore);
  const latest = averaged[0];

  if (!weather) return null;

  return (
    <Card className={`border-0 shadow-md bg-gradient-to-br ${weather.colorFrom} ${weather.colorTo}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Today's Sky</p>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-4xl">{weather.emoji}</span>
              <button
                onClick={() => setShowExplanation(!showExplanation)}
                className={`text-xl font-bold ${weather.textColor} hover:underline cursor-pointer text-left`}
              >
                {weather.label}
              </button>
            </div>

            {showDetails && latest && (
              <div className="space-y-1.5 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-medium">Energy Wind</span>
                  <span className="text-xs font-semibold text-slate-700">{getEnergyWind(latest.mood_score)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-medium">Stress Cloud</span>
                  <span className="text-xs font-semibold text-slate-700">{getStressCloud(latest.pressure_score)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`mt-3 text-xs ${weather.textColor} bg-white/60 rounded-lg p-2.5`}
            >
              💡 Burnout Score is based on your last 3 entries.
            </motion.div>
          )}
        </AnimatePresence>

        <p className={`text-xs ${weather.textColor} mt-2 opacity-80`}>{weather.desc}</p>
      </CardContent>
    </Card>
  );
}