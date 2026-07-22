import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { averageTrackersByDate, calcBurnoutScore, getBurnoutWeather, getEnergyWind, getStressCloud } from '@/utils/trackerUtils';
import WinEmoji from '@/components/WinEmoji';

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
    <Card className="border-0 shadow-md bg-white overflow-hidden">
      <div className="h-1.5 bg-primary" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wide">Today's Sky</p>
            <div className="flex items-center gap-2 mb-2">
              <WinEmoji emoji={weather.emoji} size={36} className="inline-block align-middle" />
              <button
                onClick={() => setShowExplanation(!showExplanation)}
                className="text-xl font-bold text-foreground hover:underline cursor-pointer text-left"
              >
                {weather.label}
              </button>
            </div>

            {showDetails && latest && (
              <div className="space-y-1.5 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground font-medium">Energy Wind</span>
                  <span className="text-xs font-semibold text-foreground inline-flex items-center gap-1">{(() => { const w = getEnergyWind(latest.mood_score); return <><WinEmoji emoji={w.emoji} size={12} className="inline-block align-middle" /> {w.label}</>; })()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground font-medium">Stress Cloud</span>
                  <span className="text-xs font-semibold text-foreground inline-flex items-center gap-1">{(() => { const w = getStressCloud(latest.pressure_score); return <><WinEmoji emoji={w.emoji} size={12} className="inline-block align-middle" /> {w.label}</>; })()}</span>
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
              className="mt-3 text-xs text-muted-foreground bg-secondary rounded-lg p-2.5"
            >
              <span className="inline-flex items-center gap-1"><WinEmoji emoji="💡" size={12} className="inline-block align-middle" /> Burnout Score is based on your last 3 entries.</span>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-xs text-muted-foreground mt-2">{weather.desc}</p>
      </CardContent>
    </Card>
  );
}