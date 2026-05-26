import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { base44 } from '@/api/base44Client';

const WINS = [
  { id: 'slept_early', label: 'Slept before midnight', emoji: '🌙' },
  { id: 'took_break', label: 'Took a real break', emoji: '☕' },
  { id: 'drank_water', label: 'Drank enough water', emoji: '💧' },
  { id: 'asked_help', label: 'Asked for help', emoji: '🙋' },
  { id: 'no_screens', label: 'Phone-free time before bed', emoji: '📵' },
  { id: 'went_outside', label: 'Got some fresh air', emoji: '🌿' },
  { id: 'ate_properly', label: 'Ate a proper meal', emoji: '🥗' },
  { id: 'deep_breath', label: 'Took a deep breath', emoji: '🌬️' },
  { id: 'said_no', label: 'Said no to something', emoji: '✋' },
  { id: 'journaled', label: 'Wrote how I felt', emoji: '📓' },
];

const TODAY = new Date().toISOString().split('T')[0];
const STORAGE_KEY = `tiny_wins_${TODAY}`;

export default function TinyWins() {
  const [checked, setChecked] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
  });
  const [celebrate, setCelebrate] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
  }, [checked]);

  const toggle = (id) => {
    setChecked(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      setCelebrate(id);
      setTimeout(() => setCelebrate(null), 1000);
      return [...prev, id];
    });
  };

  const count = checked.length;

  return (
    <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-slate-700">
            🌱 Tiny Wins Today
          </CardTitle>
          {count > 0 && (
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
              {count} win{count > 1 ? 's' : ''}!
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400">Small healthy moments — tap what you did today</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          {WINS.map(win => {
            const isChecked = checked.includes(win.id);
            const isCelebrating = celebrate === win.id;
            return (
              <motion.button
                key={win.id}
                type="button"
                onClick={() => toggle(win.id)}
                whileTap={{ scale: 0.95 }}
                className={`relative flex items-center gap-2 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-all border ${
                  isChecked
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-slate-200'
                }`}
              >
                <AnimatePresence>
                  {isCelebrating && (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0, y: 0 }}
                      animate={{ scale: 1.5, opacity: 1, y: -20 }}
                      exit={{ opacity: 0 }}
                      className="absolute -top-2 left-1/2 -translate-x-1/2 pointer-events-none text-base z-10"
                    >
                      ✨
                    </motion.span>
                  )}
                </AnimatePresence>
                <span className="text-base">{win.emoji}</span>
                <span className="leading-tight">{win.label}</span>
                {isChecked && (
                  <span className="ml-auto text-emerald-500 text-base">✓</span>
                )}
              </motion.button>
            );
          })}
        </div>
        {count >= 5 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 bg-emerald-50 rounded-xl p-3 text-xs text-emerald-700 text-center"
          >
            🎉 {count} tiny wins! These small choices add up more than you think.
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}