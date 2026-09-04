import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WinEmoji from '@/components/WinEmoji';
import { getBiome, getBiomeFloatEmojis, getBiomeBackground } from '@/lib/biomeCurrency';
import { getBiomePet, getPetState, getPetBadge } from '@/lib/biomePet';
import useWaitingCompanionLines from '@/hooks/useWaitingCompanionLines';
import useDailyCompanionLine from '@/hooks/useDailyCompanionLine';
import TypewriterText from '@/components/TypewriterText';
import BiomePetHearts from '@/components/BiomePetHearts';

// Gentle, supportive words the pet "says," chosen by how the user is doing.
const SUPPORT_LINES = {
  playful: [
    "You're amazing — just so you know!",
    "I'm so proud of you today!",
    "You're absolutely glowing. Keep it up!",
    "Look at you go — incredible.",
    "You're killing it today. For real.",
    "This energy? Unstoppable. That's you.",
    "You're a whole ray of sunshine right now.",
    "The world's better with you in it. Mean it.",
  ],
  happy: [
    "You're doing great. Keep going.",
    "Little steps still count.",
    "I'm glad you're here.",
  ],
  sleepy: [
    "Rest is productive too.",
    "Be gentle with yourself today.",
    "It's okay to slow down.",
  ],
  waiting: [
    "You've got this — one moment at a time.",
    "There's light at the end of the tunnel. Keep going.",
    "The light's coming. I'm here till it does.",
  ],
  neutral: [
    "You matter, exactly as you are.",
    "Even hard days are valid days.",
    "Take it one step at a time.",
  ],
};

// A small "window" into the user's current biome that lives on the Home tab.
// Tapping it expands into the full-screen BiomePortal via a shared `layoutId`.
// The pet companion idles here at a smaller scale.
export default function BiomePortalWindow({ themeKey, moodEntries = [], todayTracker, onOpen }) {
  const biome = getBiome(themeKey);
  const pet = getBiomePet(themeKey);
  const state = getPetState(moodEntries, todayTracker);
  const floatEmojis = getBiomeFloatEmojis(themeKey);

  // The "waiting" companion pulls from a tailored pool of up to 50 lines built
  // from the user's recent journals, daily check-ins, and school-mode signals.
  const waitingLines = useWaitingCompanionLines(state === 'waiting').data;
  const baseLines = SUPPORT_LINES[state] || SUPPORT_LINES.neutral;
  const lines = state === 'waiting'
    ? (waitingLines && waitingLines.length ? waitingLines : baseLines)
    : baseLines;
  const [lineIdx, setLineIdx] = useState(0);
  useEffect(() => {
    setLineIdx(0);
    const id = setInterval(() => setLineIdx((i) => (i + 1) % lines.length), 7000);
    return () => clearInterval(id);
  }, [state, lines.length]);

  // The waiting companion types its words out and never repeats a line more
  // than twice in a day.
  const isWaiting = state === 'waiting';
  const waitingLine = useDailyCompanionLine(lines, isWaiting);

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
      style={(() => {
        const img = getBiomeBackground(themeKey);
        return img
          ? { backgroundImage: `linear-gradient(160deg, hsl(var(--primary) / 0.25), hsl(var(--accent) / 0.18) 60%, hsl(var(--background) / 0.55)), url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center' }
          : { background: 'linear-gradient(160deg, hsl(var(--primary) / 0.25), hsl(var(--accent) / 0.18) 60%, transparent), hsl(var(--background))' };
      })()}
    >
      {/* Window frame label */}
      <div className="absolute top-3 left-4 z-20">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground/85">Biome Window</p>
        <p className="text-base font-black text-foreground -mt-0.5 drop-shadow-sm">{biome.biomeName}</p>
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
        <BiomePetHearts ambient size={18} />
        <motion.div
          animate={state === 'playful'
            ? { y: [0, -16, 0], x: [0, 6, -4, 0], scale: [1, 1.1, 1], rotate: [0, -5, 5, 0] }
            : state === 'sleepy'
            ? { y: [0, -3, 0], rotate: [-2, 2, -2], scale: [1, 1.02, 1] }
            : state === 'waiting'
            ? { x: [-3, 3, -3], y: [0, -2, 0] }
            : { y: [0, -5, 0], rotate: [-2, 2, -2], scale: [1, 1.03, 1] }}
          transition={state === 'playful'
            ? { duration: 1.3, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative"
        >
          {/* Supportive words from the pet — placed inside the pet's box so the
              bubble sits just above the pet. The window has overflow-hidden, so
              anything positioned above the window's top edge gets clipped;
              keeping the bubble within the pet's box keeps it (and the
              typewriter reveal) visible. */}
          <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 z-30 w-max max-w-[170px]">
            {isWaiting ? (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="relative bg-card backdrop-blur rounded-2xl px-3 py-1.5 shadow-lg border border-primary/15"
              >
                <TypewriterText key={waitingLine} text={waitingLine} speed={28} className="text-[11px] font-semibold text-foreground text-center leading-snug" />
                <span className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 rotate-45 bg-card border-r border-b border-primary/15" />
              </motion.div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={lineIdx}
                  initial={{ opacity: 0, y: 6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="relative bg-card backdrop-blur rounded-2xl px-3 py-1.5 shadow-lg border border-primary/15"
                >
                  <TypewriterText key={lineIdx} text={lines[lineIdx]} speed={28} className="text-[11px] font-semibold text-foreground text-center leading-snug" />
                  <span className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 rotate-45 bg-card border-r border-b border-primary/15" />
                </motion.div>
              </AnimatePresence>
            )}
          </div>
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
      <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1 text-foreground/70">
        <span className="text-[10px] font-bold">Tap to expand</span>
      </div>
    </motion.button>
  );
}