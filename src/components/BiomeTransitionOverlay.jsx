import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WinEmoji from '@/components/WinEmoji';
import { getBiome, getBiomeFloatEmojis, getBiomeAvatarEmojis } from '@/lib/biomeCurrency';

const COUNT = 52;
const HOLD_MS = 2600;
const EASE = [0.16, 1, 0.3, 1];

// An immersive, celebratory transition that fills the screen with the new
// biome's signature Windows-3D emoji imagery whenever the user switches biomes.
// Emoji rain in from the top or bottom and swell/settle into place, while a
// confetti-burst of the biome's own emoji radiates out from the center.
export default function BiomeTransitionOverlay({ themeKey }) {
  const [show, setShow] = useState(false);
  const [first, setFirst] = useState(true);

  useEffect(() => {
    if (first) { setFirst(false); return; }
    setShow(true);
    const t = setTimeout(() => setShow(false), HOLD_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeKey]);

  const emojis = getBiomeFloatEmojis(themeKey);
  const avatars = getBiomeAvatarEmojis(themeKey);
  const biome = getBiome(themeKey);
  const palette = emojis.length >= 2 ? emojis : avatars;

  const particles = Array.from({ length: COUNT }).map((_, i) => {
    const emoji = palette[i % palette.length];
    const down = i % 2 === 0;
    const startY = down ? '-90vh' : '118vh';
    const settleY = down ? `${4 + ((i * 11) % 84)}vh` : `${12 + ((i * 17) % 76)}vh`;
    const left = `${4 + ((i * 23) % 92)}%`;
    const size = 30 + ((i * 13) % 44); // 30 .. 73
    const delay = ((i % 11) * 0.04) + ((i % 3) * 0.02);
    const duration = 1.0 + (((i * 7) % 11) / 10); // 1.0 .. 1.9
    const rotate = (i % 2 ? 1 : -1) * (50 + ((i * 19) % 90));
    const drift = (i % 2 ? 1 : -1) * (12 + (i % 4) * 8);
    return { key: i, emoji, left, size, delay, duration, rotate, drift, down, startY, settleY };
  });

  // Center confetti-burst using the biome's own emojis.
  const burst = Array.from({ length: 18 }).map((_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 130 + ((i * 31) % 90);
    return {
      key: `b${i}`,
      emoji: palette[(i + 3) % palette.length],
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      delay: 0.25 + (i % 6) * 0.05,
      dur: 0.9 + ((i % 4) * 0.15),
      rot: (i % 2 ? 1 : -1) * (120 + (i % 3) * 40),
    };
  });

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[120] pointer-events-none overflow-hidden"
        >
          {/* Radial tint of the biome's primary hue */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.22 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
            style={{ background: 'radial-gradient(circle at 50% 45%, hsl(var(--primary) / 0.55), transparent 62%)' }}
          />

          {/* Emoji rain settling into place */}
          {particles.map(p => (
            <motion.div
              key={p.key}
              initial={{ left: p.left, y: p.startY, opacity: 0, scale: 0.45, rotate: 0 }}
              animate={{ y: p.settleY, opacity: [0, 1, 1, 0.95], scale: 1, rotate: p.rotate, left: `calc(${p.left} + ${p.drift}px)` }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: p.duration, delay: p.delay, ease: EASE }}
              style={{ position: 'absolute', top: 0 }}
            >
              <WinEmoji emoji={p.emoji} size={p.size} />
            </motion.div>
          ))}

          {/* Center radial burst */}
          <div className="absolute inset-0 flex items-center justify-center">
            {burst.map(b => (
              <motion.div
                key={b.key}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
                animate={{ x: b.x, y: b.y, opacity: [0, 1, 0], scale: [0.4, 1.1, 0.8], rotate: b.rot }}
                transition={{ duration: b.dur, delay: b.delay, ease: 'easeOut' }}
                style={{ position: 'absolute' }}
              >
                <WinEmoji emoji={b.emoji} size={40} />
              </motion.div>
            ))}
          </div>

          {/* Biome name badge */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0, y: 18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', bounce: 0.4, duration: 0.6, delay: 0.1 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="bg-white/85 dark:bg-black/70 backdrop-blur-md border border-primary/30 rounded-full px-7 py-3.5 shadow-2xl text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/70">Entering Biome</p>
              <p className="text-2xl font-black text-primary">{biome.shopName.replace(/ Shop$/, '')}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}