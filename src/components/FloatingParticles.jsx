import { motion } from 'framer-motion';
import { getBiomeFloatEmojis } from '@/lib/biomeCurrency';
import WinEmoji from '@/components/WinEmoji';

// Floating theme-emoji particles that drift across the whole app.
// Rendered as Windows 3D Fluent emoji images so they look identical on every device,
// and the set changes to match the user's active biome. Lives in the Layout so it
// stays visible on every page. They cross left→right endlessly while gently bobbing
// and rotating, so the background always feels alive.
const COUNT = 18;
const SNOW_COUNT = 28;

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
    opacity: 0.32 + (i % 3) * 0.08,       // 0.32 / 0.40 / 0.48
  }));
  // Falling snowflakes — only in the Snowfall biome. They drift top→bottom with
  // a gentle sideways sway so the winter biome feels like a living snowfall.
  const snowflakes = theme === 'snowfall'
    ? Array.from({ length: SNOW_COUNT }, (_, i) => ({
        id: i,
        left: (i * (100 / SNOW_COUNT) + (i % 7) * 1.4) % 100,
        duration: 7 + (i % 5) * 2.6,        // 7–17s per fall
        delay: -((i * 1.7) % 17),           // prefill so flakes are already mid-air
        size: 12 + (i % 4) * 6,             // 12–30px
        sway: (i % 2 ? 1 : -1) * (12 + (i % 4) * 6),
        opacity: 0.36 + (i % 3) * 0.12,    // 0.36 / 0.48 / 0.60
      }))
    : [];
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
      {theme === 'snowfall' && snowflakes.map((s) => (
        <motion.div
          key={`snow-${s.id}`}
          className="absolute select-none"
          style={{ left: `${s.left}%` }}
          initial={{ y: '-12vh' }}
          animate={{ y: '112vh' }}
          transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: 'linear' }}
        >
          <motion.div
            style={{ opacity: s.opacity }}
            animate={{ x: [0, s.sway, 0], rotate: [-10, 10, -10] }}
            transition={{ duration: s.duration / 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <WinEmoji emoji="❄️" size={s.size} />
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}