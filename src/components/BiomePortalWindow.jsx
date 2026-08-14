import { motion } from 'framer-motion';
import WinEmoji from '@/components/WinEmoji';
import { getBiome, getBiomeFloatEmojis } from '@/lib/biomeCurrency';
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

  const frameColor = 'hsl(var(--foreground) / 0.85)';
  const sillColor = 'hsl(var(--foreground) / 0.78)';

  return (
    <motion.button
      layoutId="biome-portal-frame"
      whileTap={{ scale: 0.98 }}
      onClick={onOpen}
      className="relative block w-full max-w-[320px] mx-auto text-left focus:outline-none"
    >
      {/* Window frame / casing */}
      <div
        className="relative rounded-lg overflow-hidden shadow-xl"
        style={{ border: `8px solid ${frameColor}`, background: frameColor }}
      >
        {/* Glass pane — square */}
        <div
          className="relative w-full aspect-square overflow-hidden"
          style={{ background: 'linear-gradient(160deg, hsl(var(--primary) / 0.25), hsl(var(--accent) / 0.18) 60%, hsl(var(--background)))' }}
        >
          {/* Window frame label */}
          <div className="absolute top-2 left-2.5 z-30">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/70 leading-none">Biome Window</p>
            <p className="text-sm font-black text-foreground mt-0.5 leading-none">{biome.biomeName}</p>
          </div>

          {/* Cross mullions dividing the glass into panes */}
          <div className="absolute inset-0 pointer-events-none z-10">
            <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-px" style={{ background: 'rgba(255,255,255,0.35)', boxShadow: '0 0 2px rgba(0,0,0,0.15)' }} />
            <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-px" style={{ background: 'rgba(255,255,255,0.35)', boxShadow: '0 0 2px rgba(0,0,0,0.15)' }} />
          </div>

          {/* Soft glass glare in the upper panes */}
          <div
            className="absolute inset-0 pointer-events-none z-10 opacity-40"
            style={{ background: 'linear-gradient(125deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 38%)' }}
          />

          {/* Ambient floats */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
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

          {/* Pet idling center */}
          <div className="absolute inset-0 flex items-center justify-center z-20">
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
              <WinEmoji emoji={pet.emoji} size={76} className="relative drop-shadow-lg" />
              {state === 'sleepy' && (
                <motion.span
                  animate={{ y: [-2, -10, -2], opacity: [0, 1, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute top-0 right-2 text-sm font-bold text-primary/60"
                >z</motion.span>
              )}
            </motion.div>
          </div>

          {/* Pet name + status pill */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 bg-white/85 dark:bg-black/55 backdrop-blur rounded-full px-3 py-1.5 shadow border border-primary/10">
            <span className="text-[13px] font-bold text-foreground">{pet.name}</span>
            <span className="text-xs">{getPetBadge(state)}</span>
            <span className="text-[10px] font-semibold text-muted-foreground capitalize">· {state}</span>
          </div>

          {/* Tap hint */}
          <div className="absolute bottom-2.5 left-2.5 z-30 flex items-center gap-1 text-primary/60">
            <span className="text-[10px] font-bold">Tap to expand</span>
          </div>
        </div>
      </div>

      {/* Window sill */}
      <div
        className="h-3 rounded-b-lg shadow-md -mx-1"
        style={{ background: sillColor }}
      />
    </motion.button>
  );
}