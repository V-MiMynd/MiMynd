import React from 'react';
import { motion } from 'framer-motion';
import { getBiomeFloatEmojis } from '@/lib/biomeCurrency';
import WinEmoji from '@/components/WinEmoji';

// Floating theme-emoji particles that drift across the whole app.
// Rendered as Windows 3D Fluent emoji images so they look identical on every device,
// and the set changes to match the user's active biome. Lives in the Layout so it
// stays visible on every page.
export default function FloatingParticles({ theme }) {
  const emojis = getBiomeFloatEmojis(theme);
  const particles = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    emoji: emojis[i % emojis.length],
    top: 4 + (i * 7) % 92,           // spread vertically 4–96%
    duration: 18 + (i * 3.7) % 22,   // 18–40s
    delay: -(i * 4.1) % 38,          // stagger so they don't all start together
    size: 22 + (i % 3) * 8,           // 22/30/38 px
  }));
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-20" aria-hidden>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute select-none"
          style={{ top: `${p.top}%`, opacity: 0.14 }}
          initial={{ x: '-8vw' }}
          animate={{ x: '108vw' }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <WinEmoji emoji={p.emoji} size={p.size} />
        </motion.div>
      ))}
    </div>
  );
}