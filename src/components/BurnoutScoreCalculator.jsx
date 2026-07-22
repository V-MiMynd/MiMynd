import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Info } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';

export function calculateBurnoutScore(trackers) {
  if (!trackers) return null;
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  threeDaysAgo.setHours(0, 0, 0, 0);
  const lastThree = trackers
    .filter(t => t.date && new Date(t.date + 'T00:00:00') >= threeDaysAgo)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  if (lastThree.length < 3) return null;
  
  const scores = lastThree.map(entry => {
    // Sleep scoring (convert hours to burnout scale)
    let sleepScore;
    if (entry.sleep_hours >= 8) sleepScore = 2;
    else if (entry.sleep_hours >= 6) sleepScore = 5;
    else if (entry.sleep_hours >= 4) sleepScore = 8;
    else sleepScore = 10;
    
    // Convert positive factors to burnout impact (inverse)
    const energyInverse = 10 - entry.mood_score; // Using mood as energy proxy
    const moodInverse = 10 - entry.mood_score;
    const socialInverse = entry.social_energy === 'very_high' ? 2 :
                         entry.social_energy === 'high' ? 4 :
                         entry.social_energy === 'moderate' ? 6 :
                         entry.social_energy === 'low' ? 8 : 10;
    
    // Calculate burnout score for this entry
    const burnout = (
      entry.pressure_score * 0.30 +  // Stress 30%
      entry.pressure_score * 0.20 +  // Academic pressure 20% (using pressure as proxy)
      sleepScore * 0.15 +             // Sleep 15%
      energyInverse * 0.15 +          // Energy 15%
      moodInverse * 0.10 +            // Mood 10%
      socialInverse * 0.10            // Social 10%
    );
    
    return burnout;
  });
  
  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(avgScore * 10) / 10;
}

export function getBurnoutWeather(score) {
  if (score === null) return null;
  if (score <= 3) return { level: 'clear', emoji: '☀️', text: 'Clear Skies', color: 'text-green-600' };
  if (score <= 6) return { level: 'partly-cloudy', emoji: '⛅', text: 'Partly Cloudy', color: 'text-yellow-600' };
  if (score <= 8) return { level: 'storm-warning', emoji: '⛈️', text: 'Storm Warning', color: 'text-orange-600' };
  return { level: 'heavy-storm', emoji: '🌩️', text: 'Heavy Storm', color: 'text-red-600' };
}

export default function BurnoutScoreCalculator({ trackers, showInfo = false }) {
  const score = calculateBurnoutScore(trackers);
  const weather = getBurnoutWeather(score);
  
  if (!weather) return null;
  
  return (
    <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-slate-800">Burnout Score</h3>
            <p className="text-xs text-slate-500">Based on the past 3 days</p>
          </div>
          <div className="text-center">
            <div className="text-3xl mb-1"><WinEmoji emoji={weather.emoji} size={28} className="inline-block align-middle" /></div>
            <p className={`text-lg font-bold ${weather.color}`}>{score}/10</p>
          </div>
        </div>
        
        <div className="w-full bg-slate-200 rounded-full h-2 mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(score / 10) * 100}%` }}
            transition={{ duration: 1 }}
            className={`h-2 rounded-full ${
              score <= 3 ? 'bg-green-500' :
              score <= 6 ? 'bg-yellow-500' :
              score <= 8 ? 'bg-orange-500' :
              'bg-red-500'
            }`}
          />
        </div>
        
        <p className={`text-sm font-medium ${weather.color}`}>{weather.text}</p>
        
        {showInfo && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex items-start gap-2 text-xs text-slate-500">
              <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
              <p>
                Burnout score combines stress, sleep, mood, energy, and social connection from the past 3 calendar days.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}