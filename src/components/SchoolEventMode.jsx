import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronDown } from 'lucide-react';

export const MODES = [
  { id: 'finals',        label: 'Finals Week',   emoji: '📝', gradient: 'from-rose-500 to-pink-600' },
  { id: 'ap_season',     label: 'AP Season',     emoji: '🎓', gradient: 'from-violet-500 to-purple-600' },
  { id: 'test_tomorrow', label: 'Test Tomorrow', emoji: '😬', gradient: 'from-sky-500 to-blue-500' },
  { id: 'project_week',  label: 'Big Project',   emoji: '📋', gradient: 'from-amber-500 to-orange-500' },
  { id: 'on_break',      label: 'On Break',      emoji: '🏖️', gradient: 'from-teal-500 to-emerald-500' },
  { id: 'normal',        label: 'Regular Week',  emoji: '☀️', gradient: 'from-emerald-500 to-teal-500' },
];

export const STORAGE_KEY = 'school_event_mode';

export default function SchoolEventMode() {
  const [activeMode, setActiveMode] = useState(() => localStorage.getItem(STORAGE_KEY) || null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (activeMode) localStorage.setItem(STORAGE_KEY, activeMode);
    else localStorage.removeItem(STORAGE_KEY);
  }, [activeMode]);

  const current = MODES.find(m => m.id === activeMode);

  return (
    <div className="space-y-2">
      {/* Main button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen(o => !o)}
        className={`w-full rounded-2xl p-4 flex items-center justify-between shadow-md text-left bg-gradient-to-r ${current ? current.gradient : 'from-slate-400 to-slate-500'}`}
      >
        <div>
          <p className="text-white/70 text-xs font-bold uppercase tracking-widest">School Mode</p>
          <p className="text-white font-black text-base mt-0.5">
            {current ? `${current.emoji} ${current.label}` : '📅 Tap to set your week'}
          </p>
        </div>
        <ChevronDown className={`w-5 h-5 text-white/80 transition-transform ${open ? 'rotate-180' : ''}`} />
      </motion.button>

      {/* Mode picker */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="grid grid-cols-2 gap-2 pt-1">
              {MODES.map(mode => (
                <motion.button
                  key={mode.id}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => { setActiveMode(mode.id); setOpen(false); }}
                  className={`bg-gradient-to-br ${mode.gradient} rounded-2xl px-4 py-3 text-left shadow-sm flex items-center gap-2 ${activeMode === mode.id ? 'ring-2 ring-white/60' : 'opacity-80'}`}
                >
                  <span className="text-xl">{mode.emoji}</span>
                  <span className="text-white font-bold text-sm">{mode.label}</span>
                  {activeMode === mode.id && <span className="ml-auto text-white text-xs">✓</span>}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hub link */}
      {current && !open && (
        <Link to="/SchoolModeHub">
          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className={`w-full rounded-2xl px-4 py-3 bg-gradient-to-r ${current.gradient} opacity-80 flex items-center justify-between shadow-sm`}
          >
            <p className="text-white font-bold text-sm">Open {current.label} tools</p>
            <ChevronRight className="w-4 h-4 text-white/80" />
          </motion.div>
        </Link>
      )}
    </div>
  );
}