import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Leaf } from 'lucide-react';

// Global pub/sub for leaf reward events
let listeners = [];
export function triggerLeafReward(amount, prevLeaves = 0) {
  listeners.forEach(fn => fn({ amount, prevLeaves, id: Date.now() }));
}
export function onLeafRewardEvent(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter(l => l !== fn); };
}

// Simple chime using Web Audio API
function playLeafSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const frequencies = [523, 659, 784, 1047]; // C5, E5, G5, C6
    frequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.3);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.35);
    });
  } catch {}
}

function greenConfetti() {
  confetti({
    particleCount: 80,
    spread: 60,
    origin: { y: 0.4 },
    colors: ['#22c55e', '#4ade80', '#86efac', '#fbbf24', '#a78bfa'],
  });
}

function megaConfetti() {
  // Fired when crossing a 100-leaf milestone
  confetti({ particleCount: 200, spread: 100, origin: { y: 0.35 }, colors: ['#22c55e', '#fbbf24', '#a78bfa', '#f472b6', '#60a5fa'] });
  setTimeout(() => confetti({ particleCount: 100, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#22c55e', '#fbbf24'] }), 300);
  setTimeout(() => confetti({ particleCount: 100, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#a78bfa', '#f472b6'] }), 300);
}

export default function LeafRewardToast() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const unsub = onLeafRewardEvent(evt => {
      playLeafSound();
      greenConfetti();

      // Check for 100-leaf milestone crossing
      const prev = evt.prevLeaves;
      const next = prev + evt.amount;
      const milestone = Math.floor(next / 100) * 100;
      if (milestone > 0 && Math.floor(prev / 100) < Math.floor(next / 100)) {
        setTimeout(() => megaConfetti(), 600);
      }

      setEvents(prev => [...prev, evt]);
      setTimeout(() => setEvents(prev => prev.filter(e => e.id !== evt.id)), 2500);
    });
    return unsub;
  }, []);

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[400] flex flex-col items-center gap-2 pointer-events-none">
      <AnimatePresence>
        {events.map(evt => (
          <motion.div
            key={evt.id}
            initial={{ opacity: 0, scale: 0.5, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -30 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="flex items-center gap-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white px-5 py-2.5 rounded-2xl shadow-2xl"
          >
            <motion.span
              animate={{ rotate: [0, -15, 15, -10, 10, 0], scale: [1, 1.3, 1] }}
              transition={{ duration: 0.5 }}
              className="text-2xl"
            >
              <Leaf className="w-6 h-6" />
            </motion.span>
            <div>
              <p className="font-black text-lg leading-none">+{evt.amount} earned!</p>
              <p className="text-green-100 text-xs">Keep it up</p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}