import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import WinEmoji from '@/components/WinEmoji';

// Global XP event bus
let listeners = [];
export function triggerXP(amount, label = '') {
  listeners.forEach(fn => fn({ amount, label, id: Date.now() }));
}
export function onXPEvent(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter(l => l !== fn); };
}

export default function XPPopup() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const unsub = onXPEvent(evt => {
      setEvents(prev => [...prev, evt]);
      setTimeout(() => setEvents(prev => prev.filter(e => e.id !== evt.id)), 2200);
    });
    return unsub;
  }, []);

  return (
    <div className="fixed top-16 right-4 z-[200] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {events.map(evt => (
          <motion.div
            key={evt.id}
            initial={{ opacity: 0, x: 40, scale: 0.7 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold text-sm px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2"
          >
            <span><WinEmoji emoji="⚡" size={14} className="inline-block align-middle" /></span>
            <span>+{evt.amount} XP</span>
            {evt.label && <span className="font-normal text-xs opacity-90">{evt.label}</span>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}