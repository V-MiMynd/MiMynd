import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const MODES = [
  {
    id: 'finals',
    label: 'Finals Week',
    emoji: '📝',
    color: 'bg-rose-50 border-rose-200',
    textColor: 'text-rose-700',
    tips: [
      'Study in 25-min blocks — your brain needs rest to retain info.',
      'Sleep matters more than cramming the night before.',
      'You\'ve prepared. Trust what you know.',
    ],
    reminder: 'Finals mode: go easy on yourself today 🌿',
  },
  {
    id: 'ap_season',
    label: 'AP Season',
    emoji: '🎓',
    color: 'bg-violet-50 border-violet-200',
    textColor: 'text-violet-700',
    tips: [
      'AP exams test skills, not just memory — stay calm.',
      'Practice active recall over re-reading notes.',
      'Take short walks between subjects.',
    ],
    reminder: 'AP season: pace yourself, not just the material 📚',
  },
  {
    id: 'test_tomorrow',
    label: 'Test Tomorrow',
    emoji: '😬',
    color: 'bg-sky-50 border-sky-200',
    textColor: 'text-sky-700',
    tips: [
      'Review key concepts, then put the notes down by 10pm.',
      'Sleep beats an all-nighter — your brain consolidates while you rest.',
      'You know more than you think. Trust yourself.',
    ],
    reminder: 'Test tomorrow: rest is part of studying 😴',
  },
  {
    id: 'project_week',
    label: 'Big Project',
    emoji: '📋',
    color: 'bg-amber-50 border-amber-200',
    textColor: 'text-amber-700',
    tips: [
      'Start with the easiest part to build momentum.',
      'Avoid perfectionism on the first draft.',
      'Tell someone what you\'re working on — it helps.',
    ],
    reminder: 'Big project mode: one piece at a time 💪',
  },
  {
    id: 'on_break',
    label: 'On Break',
    emoji: '🏖️',
    color: 'bg-teal-50 border-teal-200',
    textColor: 'text-teal-700',
    tips: [
      'Breaks are for recharging, not catching up on everything at once.',
      'Do something you actually enjoy — not just what\'s productive.',
      'Let yourself rest without guilt. You\'ve earned it.',
    ],
    reminder: 'On break: rest is the whole point 🌴',
  },
  {
    id: 'normal',
    label: 'Regular Week',
    emoji: '☀️',
    color: 'bg-emerald-50 border-emerald-200',
    textColor: 'text-emerald-700',
    tips: [
      'Use lighter weeks to build healthy habits.',
      'Check in with yourself daily, even briefly.',
      'Rest is not a reward — it\'s part of the process.',
    ],
    reminder: 'Regular week: good time to recharge 🌿',
  },
];

const STORAGE_KEY = 'school_event_mode';

export default function SchoolEventMode() {
  const [activeMode, setActiveMode] = useState(() => localStorage.getItem(STORAGE_KEY) || null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (activeMode) localStorage.setItem(STORAGE_KEY, activeMode);
    else localStorage.removeItem(STORAGE_KEY);
  }, [activeMode]);

  const current = MODES.find(m => m.id === activeMode);

  return (
    <Card className={`border shadow-md ${current ? current.color : 'bg-white/80 border-slate-100'}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-0.5">School Mode</p>
            <p className={`font-bold text-sm ${current ? current.textColor : 'text-slate-700'}`}>
              {current ? `${current.emoji} ${current.label}` : '📅 What\'s your week like?'}
            </p>
          </div>
          <button
            onClick={() => setExpanded(e => !e)}
            className="text-xs text-slate-400 hover:text-slate-600 underline underline-offset-2"
          >
            {expanded ? 'close' : 'change'}
          </button>
        </div>

        {current && !expanded && (
          <p className="text-xs text-slate-500 italic mb-2">{current.tips[Math.floor(Date.now() / 86400000) % current.tips.length]}</p>
        )}
        {current && !expanded && (
          <Link to="/SchoolModeHub" className={`inline-flex items-center gap-1 text-xs font-bold ${current.textColor} hover:underline`}>
            Explore tools for this mode <ChevronRight className="w-3 h-3" />
          </Link>
        )}

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden' }}
              className="mt-3"
            >
              <div className="grid grid-cols-2 gap-2">
                {MODES.map(mode => (
                  <button
                    key={mode.id}
                    onClick={() => { setActiveMode(mode.id); setExpanded(false); }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all text-left ${
                      activeMode === mode.id
                        ? `${mode.color} ${mode.textColor} border-current`
                        : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>{mode.emoji}</span>
                    <span>{mode.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}