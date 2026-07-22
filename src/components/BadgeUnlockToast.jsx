import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

let listeners = [];
export function triggerBadge(badge) {
  listeners.forEach(fn => fn({ badge, id: Date.now() }));
}
export function onBadgeEvent(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter(l => l !== fn); };
}

export default function BadgeUnlockToast() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const unsub = onBadgeEvent(evt => {
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.4 }, colors: ['#fbbf24', '#a78bfa', '#34d399', '#f472b6'] });
      setEvents(prev => [...prev, evt]);
      setTimeout(() => setEvents(prev => prev.filter(e => e.id !== evt.id)), 4000);
    });
    return unsub;
  }, []);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[300] flex flex-col items-center gap-2 pointer-events-none">
      <AnimatePresence>
        {events.map(evt => (
          <motion.div
            key={evt.id}
            initial={{ opacity: 0, y: -40, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className="bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-900 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3"
          >
            {evt.badge.Icon
              ? <div className="w-10 h-10 rounded-xl bg-white/30 flex items-center justify-center"><evt.badge.Icon className="w-7 h-7 text-amber-900" /></div>
              : <span className="text-3xl">{evt.badge.icon}</span>}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider opacity-70">Badge Unlocked!</p>
              <p className="font-bold text-base leading-tight">{evt.badge.name}</p>
              <p className="text-xs opacity-80">{evt.badge.description}</p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}