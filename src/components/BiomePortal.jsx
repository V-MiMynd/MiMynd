import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import BiomePetHearts from '@/components/BiomePetHearts';
import { getBiome, getBiomeFloatEmojis, getBiomeBackground } from '@/lib/biomeCurrency';
import { getBiomePet, getPetState, getPetMessage, getComfortMessage, getPetBadge } from '@/lib/biomePet';
import BiomeDeer from '@/components/BiomeDeer';
import TypewriterText from '@/components/TypewriterText';
import useWaitingCompanionLines from '@/hooks/useWaitingCompanionLines';
import useDailyCompanionLine from '@/hooks/useDailyCompanionLine';
import { lockSwipe } from '@/lib/swipeLock';

// Plain-text fallback lines for the waiting ("calm") companion, used until
// its tailored journal-aware pool has loaded.
const SUPPORT_LINES = {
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

// Full-screen immersive view of the user's current biome.
// Morphs open from the small BiomePortalWindow via a shared `layoutId`.
// The pet companion lives here, bigger and more animated than in the window.
export default function BiomePortal({ isOpen, onClose, themeKey, moodEntries = [], todayTracker }) {
  const biome = getBiome(themeKey);
  const pet = getBiomePet(themeKey);
  const state = getPetState(moodEntries, todayTracker);
  const floatEmojis = getBiomeFloatEmojis(themeKey);
  const bgImage = getBiomeBackground(themeKey);

  // Pick a fresh message each time it opens
  const [message, setMessage] = useState('');
  const [talkCount, setTalkCount] = useState(0);
  // A word for the moment someone reaches for the pet itself — always the
  // softest lines it has, fading back to its usual voice after a while.
  const [comfort, setComfort] = useState('');
  useEffect(() => {
    if (isOpen) { setMessage(getPetMessage(state)); setComfort(''); setTalkCount(c => c + 1); }
  }, [isOpen, state]);

  useEffect(() => {
    if (!comfort) return;
    const t = setTimeout(() => setComfort(''), 12000);
    return () => clearTimeout(t);
  }, [comfort]);

  const giveComfort = () => {
    setComfort((prev) => {
      let next = getComfortMessage();
      for (let i = 0; i < 6 && next === prev; i++) next = getComfortMessage();
      return next;
    });
    setTalkCount((c) => c + 1);
  };

  // Block the swipe-to-change-tab gesture while the full-screen portal is open
  // (ref-counted, safe alongside other open modals).
  useEffect(() => {
    if (!isOpen) return;
    return lockSwipe();
  }, [isOpen]);

  // The "calm companion" (waiting state) pulls from a tailored pool of up to
  // 50 lines built from the user's recent journals/check-ins, with a daily
  // no-repeat cap. It only runs while the portal is actually open so the
  // words type out live each time the user expands the biome.
  const isWaiting = state === 'waiting';
  const waitingLines = useWaitingCompanionLines(isWaiting && isOpen).data;
  const waitingLine = useDailyCompanionLine(
    waitingLines && waitingLines.length ? waitingLines : (SUPPORT_LINES.waiting || SUPPORT_LINES.neutral),
    isWaiting && isOpen
  );
  const displayText = comfort || (isWaiting ? waitingLine : message);

  // Subtle ambient drifters for the full-screen background — more numerous and
  // slower than the tiny window, so it feels like a real environment.
  const drifters = useMemo(() => {
    const COUNT = 14;
    return Array.from({ length: COUNT }).map((_, i) => ({
      key: i,
      emoji: floatEmojis[i % floatEmojis.length],
      left: (i / COUNT) * 100 + (Math.random() * 4 - 2),
      size: 26 + (i % 4) * 8,
      duration: 9 + (i % 5) * 2,
      delay: (i % 7) * 0.6,
      rotate: (i % 2 ? 1 : -1) * (8 + (i % 3) * 5),
    }));
  }, [themeKey, floatEmojis.length]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          layoutId="biome-portal-frame"
          initial={{ borderRadius: 28 }}
          exit={{ borderRadius: 28 }}
          className="fixed inset-0 z-[100] overflow-hidden backdrop-blur-2xl"
          style={bgImage ? { background: 'hsl(var(--background))' } : { background: 'linear-gradient(160deg, hsl(var(--primary) / 0.30), hsl(var(--accent) / 0.20) 55%, hsl(var(--background)))' }}
        >
          {/* Animated background artwork (fades + zooms in when the portal opens) */}
          {bgImage && (
            <>
              <motion.div
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                style={{ overflow: 'hidden' }}
              >
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.18 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                  style={{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                />
              </motion.div>
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'linear-gradient(160deg, hsl(var(--primary) / 0.28), transparent 40%, hsl(var(--background) / 0.35))' }}
              />
            </>
          )}

          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close biome portal"
            className="absolute top-4 right-4 z-30 w-11 h-11 rounded-full bg-black/20 backdrop-blur flex items-center justify-center text-white/90 hover:bg-black/30 transition-colors"
            style={{ marginTop: 'env(safe-area-inset-top)' }}
          >
            <X className="w-5 h-5" />
          </button>

          {!bgImage && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {drifters.map((d) => (
              <motion.div
                key={d.key}
                style={{ position: 'absolute', bottom: -40, left: `${d.left}%`, willChange: 'transform' }}
                initial={{ y: 0, opacity: 0, rotate: 0 }}
                animate={{ y: '-115vh', opacity: [0, 0.85, 0.85, 0], rotate: d.rotate }}
                transition={{ duration: d.duration, delay: d.delay, repeat: Infinity, ease: 'linear' }}
              >
                <WinEmoji emoji={d.emoji} size={d.size} />
              </motion.div>
            ))}
          </div>
          )}

          {/* Biome name */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="absolute top-16 left-0 right-0 text-center z-20 pointer-events-none"
            style={{ marginTop: 'env(safe-area-inset-top)' }}
          >
            <p className="text-xs font-black uppercase tracking-[0.25em] text-primary/70">Your Biome</p>
            <h2 className="text-3xl font-black text-primary mt-0.5">{biome.biomeName}</h2>
          </motion.div>

          {bgImage ? (
            <>
              <BiomeDeer isOpen={isOpen} moodEntries={moodEntries} todayTracker={todayTracker} />
              <BiomePetHearts trigger={talkCount} size={28} />
            </>
          ) : (
          <>
          {/* The pet — center stage */}
          <div className="absolute inset-0 overflow-y-auto px-6 py-10">
          <div className="min-h-full flex flex-col items-center justify-center">
            <BiomePetHearts trigger={talkCount} size={26} />
            {/* Speech bubble */}
            <AnimatePresence mode="wait">
              {message && (
                <motion.div
                  key={isWaiting ? 'waiting-bubble' : message}
                  initial={{ opacity: 0, y: 12, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ type: 'spring', bounce: 0.3, duration: 0.5 }}
                  className="mb-6 max-w-[80%]"
                >
                  <div className="relative bg-card rounded-3xl px-5 py-3 shadow-xl border border-primary/20">
                    <TypewriterText key={displayText} text={displayText} speed={28} className="text-sm font-bold text-card-foreground text-center leading-snug" />
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-card rotate-45 border-r border-b border-primary/20" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Pet body */}
            <motion.div
              animate={state === 'playful'
                ? { y: [0, -22, 0], rotate: [0, -6, 6, 0], scale: [1, 1.08, 1] }
                : state === 'sleepy'
                ? { y: [0, -6, 0], scale: [1, 1.03, 1] }
                : state === 'waiting'
                ? { x: [-4, 4, -4], rotate: [-3, 3, -3] }
                : { y: [0, -12, 0] }
              }
              transition={state === 'playful'
                ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
                : state === 'sleepy'
                ? { duration: 3.5, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
              }
              onClick={giveComfort}
              whileTap={{ scale: 0.94 }}
              role="button"
              aria-label={`Tap ${pet.name} for a kind word`}
              className="relative cursor-pointer"
            >
              <div className="absolute -inset-10 rounded-full blur-2xl" style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.35), transparent 70%)' }} />
              <WinEmoji emoji={pet.emoji} size={140} className="relative drop-shadow-xl" />
              {state === 'sleepy' && (
                <motion.div
                  animate={{ y: [-2, -16, -2], opacity: [0, 1, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute -top-2 -right-6"
                >
                  <span className="text-2xl font-bold text-primary/70">z</span>
                </motion.div>
              )}
            </motion.div>

            {/* Pet name + status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="text-center mt-6"
            >
              <p className="text-xl font-black text-foreground inline-flex items-center gap-2">
                {pet.name}
                <span className="text-base">{getPetBadge(state)}</span>
              </p>
              <p className="text-sm font-semibold text-muted-foreground mt-1">Companion</p>
              <p className="text-xs text-muted-foreground/80 mt-3 max-w-xs">
                {state === 'playful'
                  ? `Tap ${pet.name} any time you'd like a kind word. Nothing you have to do.`
                  : state === 'waiting'
                  ? `Tap ${pet.name} for a kind word any time. No check-in needed.`
                  : `${pet.name} is here with you. Take all the time you need.`}
              </p>
            </motion.div>

            {/* Tap to get a new message */}
            {!isWaiting && (
            <button
              onClick={() => {
                let next = message;
                for (let i = 0; i < 8 && next === message; i++) next = getPetMessage(state);
                setMessage(next);
                setTalkCount(c => c + 1);
              }}
              className="mt-8 px-6 py-3 rounded-full bg-primary text-primary-foreground font-bold text-sm shadow-lg active:scale-95 transition-transform flex-shrink-0"
            >
              Talk to {pet.name}
            </button>
            )}
          </div>
          </div>
          </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}