import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronDown, FileText, GraduationCap, AlertTriangle, ClipboardList, Palmtree, Sun, Calendar, Trophy, Drama } from 'lucide-react';

export const MODES = [
  { id: 'finals',        label: 'Finals Week',   icon: FileText,      gradient: 'from-rose-500 to-pink-600' },
  { id: 'ap_season',     label: 'AP Season',     icon: GraduationCap, gradient: 'from-violet-500 to-purple-600' },
  { id: 'test_tomorrow', label: 'Test Tomorrow', icon: AlertTriangle,gradient: 'from-sky-500 to-blue-500' },
  { id: 'project_week',  label: 'Big Project',   icon: ClipboardList, gradient: 'from-amber-500 to-orange-500' },
  { id: 'on_break',      label: 'On Break',      icon: Palmtree,      gradient: 'from-teal-500 to-emerald-500' },
  { id: 'game_tomorrow', label: 'Big Game Day Tomorrow', icon: Trophy, gradient: 'from-orange-500 to-red-500' },
  { id: 'audition_tomorrow', label: 'Audition Tomorrow', icon: Drama,  gradient: 'from-fuchsia-500 to-pink-600' },
  { id: 'normal',        label: 'Regular Week',  icon: Sun,           gradient: 'from-emerald-500 to-teal-500' },
];

export const STORAGE_KEY = 'school_event_mode';

export default function SchoolEventMode() {
  const [activeMode, setActiveMode] = useState(() => localStorage.getItem(STORAGE_KEY) || null);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (activeMode) localStorage.setItem(STORAGE_KEY, activeMode);
    else localStorage.removeItem(STORAGE_KEY);
  }, [activeMode]);

  const current = MODES.find(m => m.id === activeMode);

  const handleMainTap = () => {
    if (current && !open) {
      navigate('/SchoolModeHub');
    } else {
      setOpen(o => !o);
    }
  };

  return (
    <div className="space-y-2">
      {/* Main button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleMainTap}
        className="w-full rounded-2xl p-4 flex items-center justify-between shadow-md text-left bg-primary"
      >
        <div>
          <p className="text-primary-foreground/70 text-xs font-bold uppercase tracking-widest">School Mode</p>
          <p className="text-primary-foreground font-black text-base mt-0.5 inline-flex items-center gap-1.5">
            {current
              ? (<>{<current.icon className="w-4 h-4 inline" />}{current.label}</>)
              : (<><Calendar className="w-4 h-4 inline" />Tap to set your week</>)}
          </p>
          {current && !open && (
            <p className="text-primary-foreground/60 text-xs mt-1">Tap to open tools →</p>
          )}
          {!current && (
            <p className="text-primary-foreground/50 text-xs mt-1">Set your current week type</p>
          )}
        </div>
        {current && !open
          ? <ChevronRight className="w-5 h-5 text-primary-foreground/80 flex-shrink-0" />
          : <ChevronDown className={`w-5 h-5 text-primary-foreground/80 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
        }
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
                  className={`bg-primary/80 rounded-2xl px-4 py-3 text-left shadow-sm flex items-center gap-2 ${activeMode === mode.id ? 'ring-2 ring-primary-foreground/40 bg-primary' : 'opacity-75'}`}
                >
                  <mode.icon className="w-5 h-5 text-primary-foreground flex-shrink-0" />
                  <span className="text-primary-foreground font-bold text-sm">{mode.label}</span>
                  {activeMode === mode.id && <span className="ml-auto text-primary-foreground text-xs">✓</span>}
                </motion.button>
              ))}
            </div>
            {current && (
              <Link to="/SchoolModeHub" onClick={() => setOpen(false)}>
                <motion.div whileTap={{ scale: 0.98 }}
                  className="mt-2 w-full rounded-2xl px-4 py-3 bg-primary flex items-center justify-between shadow-sm">
                  <p className="text-primary-foreground font-bold text-sm">Open {current.label} tools</p>
                  <ChevronRight className="w-4 h-4 text-primary-foreground/80" />
                </motion.div>
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>


    </div>
  );
}