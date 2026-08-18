import { motion } from 'framer-motion';
import WinEmoji from '@/components/WinEmoji';
import { getBiome, getBiomeFloatEmojis, getBiomeBackground } from '@/lib/biomeCurrency';
import { getBiomePet, getPetState, getPetBadge } from '@/lib/biomePet';

// A small "window" into the user's current biome that lives on the Home tab.
// Tapping it expands into the full-screen BiomePortal via a shared `layoutId`.
// The pet companion idles here at a smaller scale.
export default function BiomePortalWindow({ themeKey, moodEntries = [], todayTracker, onOpen }) {
  const biome = getBiome(themeKey);
  const pet = getBiomePet(themeKey);
  const state = getPetState(moodEntries, todayTracker);
  const floatEmojis = getBiomeFloatEmojis(themeKey);

  // A couple of slow ambient emojis so the window looks alive even when tiny
  const drifters = [
    { emoji: floatEmojis[0] || '✨', size: 18, left: '12%', dur: 7, delay: 0, rot: 8 },
    { emoji: floatEmojis[1] || floatEmojis[0] || '✨', size: 16, left: '70%', dur: 9, delay: 1.5, rot: -6 },
  ];

  return (
    <motion.button
      layoutId="biome-portal-frame"
      whileTap={{ scale: 0.98 }}
      onClick={onOpen}
      className="relative w-full text-left rounded-3xl overflow-hidden shadow-lg focus:outline-none min-h-[180px]"
      style={{ background: 'hsl(var(--background))' }}
    >
      {/* Blurred background layer — image when available, otherwise the tinted gradient */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={(() => {
          const img = getBiomeBackground(themeKey);
          return img
            ? { backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(10px)', transform: 'scale(1.15)' }
            : { background: 'linear-gradient(160deg, hsl(var(--primary) / 0.25), hsl(var(--accent) / 0.18) 60%, transparent)' };
        })()}
      />
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(160deg, hsl(var(--primary) / 0.25), hsl(var(--accent) / 0.18) 60%, hsl(var(--background) / 0.55))' }}
      />

      {/* Window frame label */}
      <div className="absolute top-3 left-4 z-20">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/70">Biome Window</p>
        <p className="text-base font-black text-foreground -mt-0.5">{biome.biomeName}</p>
      </div>

      {/* Ambient floats */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {drifters.map((d, i) => (
          <motion.div
            key={i}
            style={{ position: 'absolute', bottom: -16, left: d.left }}
            initial={{ y: 0, opacity: 0, rotate: 0 }}
            animate={{ y: '-130%', opacity: [0, 0.7, 0.7, 0], rotate: d.rot }}
            transition={{ duration: d.dur, delay: d.delay, repeat: Infinity, ease: 'linear' }}
          >
            <WinEmoji emoji={d.emoji} size={d.size} />
          </motion.div>
        ))}
      </div>

      {/* Pet idling center — tap target circles the pet */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={state === 'playful'
            ? { y: [0, -10, 0], scale: [1, 1.06, 1] }
            : state === 'sleepy'
            ? { y: [0, -4, 0] }
            : state === 'waiting'
            ? { x: [-3, 3, -3] }
            : { y: [0, -8, 0] }}
          transition={state === 'playful'
            ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="relative"
        >
          <div className="absolute -inset-7 rounded-full blur-xl" style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.3), transparent 70%)' }} />
          <WinEmoji emoji={pet.emoji} size={84} className="relative drop-shadow-lg" />
          {state === 'sleepy' && (
            <motion.span
              animate={{ y: [-2, -10, -2], opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
              className="absolute top-0 right-3 text-sm font-bold text-primary/60"
            >z</motion.span>
          )}
        </motion.div>
      </div>

      {/* Pet name + status pill */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-white/80 dark:bg-black/50 backdrop-blur rounded-full px-3 py-1.5 shadow border border-primary/10">
        <span className="text-sm font-bold text-foreground">{pet.name}</span>
        <span className="text-xs">{getPetBadge(state)}</span>
        <span className="text-[10px] font-semibold text-muted-foreground capitalize">· {state}</span>
      </div>

      {/* Tap hint */}
      <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1 text-primary/60">
        <span className="text-[10px] font-bold">Tap to expand</span>
      </div>
    </motion.button>
  );
}