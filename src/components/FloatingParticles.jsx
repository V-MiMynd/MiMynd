import React from 'react';
import { motion } from 'framer-motion';
import { getBiomeFloatEmojis } from '@/lib/biomeCurrency';
import WinEmoji from '@/components/WinEmoji';

// Floating theme-emoji particles that drift across the whole app.
// Rendered as Windows 3D Fluent emoji images so they look identical on every device,
// and the set changes to match the user's active biome. Lives in the Layout so it
// stays visible on every page. They cross left→right endlessly while gently bobbing
// and rotating, so the background always feels alive.
const COUNT = 18;

export default function FloatingParticles({ theme }) {
  const emojis = getBiomeFloatEmojis(theme);
  const particles = Array.from({ length: COUNT }, (_, i) => ({
    id: i,
    emoji: emojis[i % emojis.length],
    top: (i * (100 / COUNT)) % 100,        // evenly spread vertically 0–100%
    duration: 22 + (i * 3.7) % 26,        // 22–48s per full crossing
    delay: -((i * 5.3) % 48),              // negative = prefill so they're already mid-flight
    size: 22 + (i % 3) * 8,               // 22 / 30 / 38 px
    bob: 5 + (i % 4) * 2,                 // vertical bob amplitude 5–11px
    bobDur: 4 + (i % 5) * 1.4,            // bob/rotate cycle 4–9.6s
    opacity: 0.14 + (i % 3) * 0.04,       // 0.14 / 0.18 / 0.22
  }));
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute select-none"
          style={{ top: `${p.top}%` }}
          initial={{ x: '-10vw' }}
          animate={{ x: '112vw' }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        >
          <motion.div
            style={{ opacity: p.opacity }}
            animate={{ y: [0, p.bob, 0], rotate: [-6, 6, -6] }}
            transition={{ duration: p.bobDur, repeat: Infinity, ease: 'easeInOut' }}
          >
            <WinEmoji emoji={p.emoji} size={p.size} />
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}