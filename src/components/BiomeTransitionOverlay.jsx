import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WinEmoji from '@/components/WinEmoji';
import { getBiome, getBiomeFloatEmojis } from '@/lib/biomeCurrency';

const COUNT = 28;

// A celebratory full-screen "crowd" of the new biome's 3D emoji assets that
// plays whenever the user switches biomes. Feels like the screen fills with the
// biome's signature imagery (clouds, trees, waves, etc.) for a moment.
export default function BiomeTransitionOverlay({ themeKey }) {
  const [show, setShow] = useState(false);
  const [first, setFirst] = useState(true);

  useEffect(() => {
    if (first) { setFirst(false); return; }
    setShow(true);
    const t = setTimeout(() => setShow(false), 2500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeKey]);

  const emojis = getBiomeFloatEmojis(themeKey);
  const biome = getBiome(themeKey);

  const particles = Array.from({ length: COUNT }).map((_, i) => ({
    key: i,
    emoji: emojis[i % emojis.length],
    left: (i * 37) % 100,
    delay: (i % 8) * 0.08,
    size: 26 + ((i * 13) % 30),
    duration: 2.0 + ((i * 7) % 12) / 10,
    rotate: (i % 2 ? 1 : -1) * (30 + (i * 17) % 70),
  }));

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[120] pointer-events-none overflow-hidden"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.18 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-primary"
          />
          {particles.map(p => (
            <motion.div
              key={p.key}
              initial={{ y: -90, opacity: 0, rotate: 0 }}
              animate={{ y: '112vh', opacity: [0, 1, 1, 0.7], rotate: p.rotate }}
              transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
              style={{ left: `${p.left}%`, top: 0 }}
              className="absolute"
            >
              <WinEmoji emoji={p.emoji} size={p.size} />
            </motion.div>
          ))}
          <motion.div
            initial={{ scale: 0.6, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', bounce: 0.4, duration: 0.6 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="bg-white/85 backdrop-blur-md border border-primary/30 rounded-full px-6 py-3 shadow-2xl text-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-primary/70">Entering Biome</p>
              <p className="text-xl font-black text-primary">{biome.shopName.replace(/ Shop$/, '')}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}