import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WinEmoji from '@/components/WinEmoji';

// Floating hearts that rise up from the pet so it always feels loving.
// Pass a changing `trigger` number (e.g. a "talk" counter) to emit a happy
// burst on interaction; ambient hearts float up on their own too.
const HEART_EMOJIS = ['❤️', '💜', '💛', '🤍', '💚', '🧡', '💖', '💞'];
let uid = 0;

export default function BiomePetHearts({ trigger = 0, ambient = true, burstCount = 1, intervalMs = 6000, size = 22 }) {
  const [hearts, setHearts] = useState([]);
  const lastTrigger = useRef(trigger);

  const spawn = (n) => {
    const fresh = Array.from({ length: n }).map(() => ({
      id: ++uid,
      emoji: HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)],
      x: Math.random() * 90 - 45,
      rise: 90 + Math.random() * 70,
      size: size + Math.round(Math.random() * 8 - 4),
      delay: Math.random() * 0.35,
    }));
    setHearts(h => [...h, ...fresh]);
    const ids = new Set(fresh.map(h => h.id));
    setTimeout(() => setHearts(h => h.filter(x => !ids.has(x.id))), 3400);
  };

  // Burst whenever the trigger value changes
  useEffect(() => {
    if (trigger !== lastTrigger.current) {
      lastTrigger.current = trigger;
      spawn(burstCount);
    }
  }, [trigger]);

  // Ambient hearts so the pet is always sending love
  useEffect(() => {
    if (!ambient) return;
    const i = setInterval(() => spawn(1), intervalMs);
    return () => clearInterval(i);
  }, [ambient, intervalMs]);

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      <AnimatePresence>
        {hearts.map(h => (
          <motion.div
            key={h.id}
            className="absolute left-1/2 top-1/2"
            initial={{ opacity: 0, y: 0, x: 0, scale: 0.4 }}
            animate={{ opacity: [0, 1, 1, 0], y: -h.rise, x: h.x, scale: [0.4, 1, 1.05, 0.7] }}
            transition={{ duration: 3, delay: h.delay, ease: 'easeOut' }}
          >
            <WinEmoji emoji={h.emoji} size={h.size} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}