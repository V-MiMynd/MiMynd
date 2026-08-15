import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion';
import { X, Heart } from 'lucide-react';
import { getPetState, getPetMessage } from '@/lib/biomePet';

// Deer body animation clips (transparent .webm). The old sprite-sheet + grazing
// GIF system has been replaced with these three videos:
//   walk  — looping walk cycle (used while wandering the stage)
//   stop  — walk-then-come-to-a-stop (plays once, then holds the standing pose)
//   run   — running to the top-left (plays once on double-tap summon)
const VIDEOS = {
  walk: 'https://media.base44.com/videos/public/699a08be47a8b2395f1aaece/55a9f3928_7ac709c378404867abef60e61a07bc4e.webm',
  stop: 'https://media.base44.com/videos/public/699a08be47a8b2395f1aaece/45c498ad0_67eb113841ed445ea2a5eb3f7a7ab983.webm',
  run:  'https://media.base44.com/videos/public/699a08be47a8b2395f1aaece/11faa6e80_1db5cd458d784b578a46166ea13dac8b.webm',
};

const FRAME_H = 215; // rendered deer height (px)
const FRAME_W = 290; // rendered deer width (px) — object-fit keeps aspect

// Obstacle layout inferred from the scene: pond in the upper-right with rocks,
// plus a couple scattered rocks. Values are fractions of the stage; safe-walk
// target picking rejects points inside them so the deer stays on the grass.
const POND_X = 0.55;
const POND_Y = 0.50;
const SCATTERED = [
  { cx: 0.16, cy: 0.62, r: 0.055 },
  { cx: 0.31, cy: 0.75, r: 0.055 },
  { cx: 0.47, cy: 0.66, r: 0.05 },
];

export default function BiomeDeer({ isOpen, moodEntries = [], todayTracker }) {
  const stageRef = useRef(null);
  const xMv = useMotionValue(0);
  const yMv = useMotionValue(0);

  const [facing, setFacing] = useState(-1); // -1 = faces right
  const [mode, setMode] = useState('idle');  // 'idle' | 'walking' | 'stopping' | 'running'
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState('');
  const [introClosed, setIntroClosed] = useState(false);
  const [behavior, setBehavior] = useState('idle'); // scheduler state
  const [showHeart, setShowHeart] = useState(false);
  const [heartKey, setHeartKey] = useState(0);

  const behaviorRef = useRef('idle');
  behaviorRef.current = behavior;

  const lastTap = useRef(0);
  const summonTarget = useRef({ x: 0, y: 0 });
  const moveCtrls = useRef([]);
  const videoRef = useRef(null);
  const heartTimer = useRef(null);
  const moodRef = useRef('calm');

  const mood = getPetState(moodEntries, todayTracker) || 'calm';
  useEffect(() => { moodRef.current = mood; }, [mood]);

  // Show the intro box whenever the portal opens.
  useEffect(() => { if (isOpen) setIntroClosed(false); }, [isOpen]);

  // Place the deer in a safe grass spot once the stage is ready.
  useEffect(() => {
    if (!stageRef.current) return;
    const place = () => {
      const r = stageRef.current.getBoundingClientRect();
      xMv.set(Math.max(24, r.width * 0.28 - FRAME_W / 2));
      yMv.set(r.height * 0.6);
      setReady(true);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [xMv, yMv]);

  // Auto-dismiss the supportive comment after a few seconds.
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 5000);
    return () => clearTimeout(t);
  }, [msg]);

  const speak = (e) => {
    e?.stopPropagation();
    setMsg(getPetMessage(moodRef.current));
    // Floating heart reaction above the head.
    setHeartKey((k) => k + 1);
    setShowHeart(true);
    clearTimeout(heartTimer.current);
    heartTimer.current = setTimeout(() => setShowHeart(false), 1200);
  };

  // When settling, only play the tail of the walk-to-stop clip (the final
  // ~3 seconds), so we skip the walking preamble and just get the stop.
  useEffect(() => {
    if (mode !== 'stopping') return;
    const v = videoRef.current;
    if (!v) return;
    const seek = () => {
      if (v.duration && isFinite(v.duration)) v.currentTime = Math.max(0, v.duration - 1);
    };
    if (v.readyState >= 1) seek();
    else v.addEventListener('loadedmetadata', seek, { once: true });
  }, [mode]);

  // --- Movement helpers -----------------------------------------------------

  const stopMove = () => {
    moveCtrls.current?.forEach((c) => { try { c.stop(); } catch { /* noop */ } });
    moveCtrls.current = [];
  };

  // Walk to a point while looping the walk clip; returns the duration in seconds.
  const animateMove = (tx, ty, onDone) => {
    const curX = xMv.get();
    const curY = yMv.get();
    setFacing(tx > curX ? -1 : 1); // flip to face direction of travel
    setMode('walking');
    const playful = moodRef.current === 'playful';
    const speed = playful ? 200 : 130;
    const dist = Math.hypot(tx - curX, ty - curY);
    const dur = Math.min(9, Math.max(0.5, dist / speed));
    stopMove();
    moveCtrls.current = [
      animate(xMv, tx, { duration: dur, ease: [0.45, 0, 0.1, 1] }),
      animate(yMv, ty, { duration: dur, ease: [0.45, 0, 0.1, 1], onComplete: onDone }),
    ];
    return dur;
  };

  // A safe grass point within the visible area, away from the pond and rocks.
  const pickSafeTarget = (stage) => {
    const left = Math.max(24, stage.width * 0.08);
    const right = Math.min(stage.width - FRAME_W - 24, stage.width * 0.56);
    const top = stage.height * 0.48;
    const bot = Math.min(stage.height * 0.7, stage.height - FRAME_H - 24);
    const spanX = Math.max(1, right - left);
    const spanY = Math.max(1, bot - top);
    for (let i = 0; i < 14; i++) {
      const tx = left + Math.random() * spanX;
      const ty = top + Math.random() * spanY;
      const fx = tx / stage.width;
      const fy = ty / stage.height;
      if (fx > POND_X && fy < POND_Y) continue;            // pond (upper-right)
      let blocked = false;
      for (const c of SCATTERED) {
        if (Math.hypot(fx - c.cx, fy - c.cy) < c.r) { blocked = true; break; }
      }
      if (!blocked) return { x: tx, y: ty };
    }
    return { x: stage.width * 0.28, y: stage.height * 0.62 };
  };

  // The shoreline just below-left of the pond, where the deer comes to drink.
  const drinkPoint = (stage) => ({
    x: Math.min(stage.width * 0.5, stage.width - FRAME_W - 24),
    y: Math.min(stage.height * 0.52, stage.height - FRAME_H - 24),
  });

  const weightsFor = (m) => {
    if (m === 'playful') return { walk: 0.5, graze: 0.2, drink: 0.1, idle: 0.2 };
    if (m === 'sleepy')  return { walk: 0.15, graze: 0.35, drink: 0.05, idle: 0.45 };
    if (m === 'waiting') return { walk: 0.3, graze: 0.35, drink: 0.15, idle: 0.2 };
    return { walk: 0.4, graze: 0.3, drink: 0.2, idle: 0.1 }; // calm (default)
  };

  const pickWeighted = (w) => {
    const entries = Object.entries(w);
    let r = Math.random() * entries.reduce((s, [, v]) => s + v, 0);
    for (const [k, v] of entries) { r -= v; if (r <= 0) return k; }
    return entries[0][0];
  };

  // A clip that isn't the walk loop has finished — settle back to idle/standing.
  const handleEnded = () => {
    const b = behaviorRef.current;
    if (b === 'stopping' || b === 'grazing' || b === 'drinking' || b === 'summon') {
      setMode('idle');
      setBehavior('idle');
    }
  };

  // --- Behaviour scheduler --------------------------------------------------

  useEffect(() => {
    if (!isOpen || !ready) return;
    const m = moodRef.current;

    if (behavior === 'idle') {
      const next = pickWeighted(weightsFor(m));
      const delay = m === 'sleepy' ? (2200 + Math.random() * 2800) : (700 + Math.random() * 1100);
      const t = setTimeout(() => setBehavior(next), delay);
      return () => clearTimeout(t);
    }

    if (behavior === 'walk') {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) { setBehavior('idle'); return () => {}; }
      const tgt = pickSafeTarget(stage);
      animateMove(tgt.x, tgt.y, () => {
        setMode('stopping');   // play walk-to-stop once
        setBehavior('stopping');
      });
      return () => stopMove();
    }

    if (behavior === 'graze') {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) { setBehavior('idle'); return () => {}; }
      const tgt = pickSafeTarget(stage);
      animateMove(tgt.x, tgt.y, () => {
        setMode('grazing');    // settle on the grass then freeze (grazing)
        setBehavior('grazing');
      });
      return () => stopMove();
    }

    if (behavior === 'drink') {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) { setBehavior('idle'); return () => {}; }
      const tgt = drinkPoint(stage);
      animateMove(tgt.x, tgt.y, () => {
        setMode('drinking');   // settle at the pond shore then freeze (drinking)
        setBehavior('drinking');
      });
      return () => stopMove();
    }

    if (behavior === 'summon') {
      setFacing(1);
      setMode('running');      // play run-to-top-left once (motion lives in the clip)
      return () => {};
    }

    // 'stopping' waits for the clip to end (handleEnded transitions to idle).
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [behavior, isOpen, ready]);

  // Manual double-tap detection that works for both mouse + touch.
  const handleStageTap = (e) => {
    const now = Date.now();
    const r = stageRef.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (now - lastTap.current < 320) {
      lastTap.current = 0;
      summonTarget.current = { x, y };
      stopMove();
      setBehavior('summon');
    } else {
      lastTap.current = now;
    }
  };

  const videoSrc = mode === 'walking' ? VIDEOS.walk : mode === 'running' ? VIDEOS.run : VIDEOS.stop;
  const loop = mode === 'walking';

  return (
    <div
      ref={stageRef}
      onPointerDown={handleStageTap}
      className="absolute inset-0 z-15 select-none"
      style={{ touchAction: 'manipulation' }}
    >
      {ready && (
        <motion.div style={{ x: xMv, y: yMv, position: 'absolute', top: 0, left: 0 }}>
          <div style={{ position: 'relative' }}>
            <video
              ref={videoRef}
              key={videoSrc}
              src={videoSrc}
              muted
              playsInline
              autoPlay
              loop={loop}
              draggable={false}
              onPointerDown={speak}
              onEnded={handleEnded}
              style={{
                width: FRAME_W,
                height: FRAME_H,
                objectFit: 'contain',
                cursor: 'pointer',
                display: 'block',
                transform: `scaleX(${mode === 'walking' || mode === 'grazing' || mode === 'drinking' ? facing : 1})`,
                filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.28))',
              }}
            />

            {/* Floating heart reaction when the deer is tapped */}
            <AnimatePresence>
              {showHeart && (
                <motion.div
                  key={heartKey}
                  initial={{ opacity: 0, y: 0, scale: 0.4 }}
                  animate={{ opacity: 1, y: -48, scale: 1.1 }}
                  exit={{ opacity: 0, y: -72, scale: 0.8 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="pointer-events-none absolute"
                  style={{ left: '50%', bottom: FRAME_H - 6, transform: 'translateX(-50%)' }}
                >
                  <div className="rounded-full bg-white/90 dark:bg-pink-200/90 p-1 shadow-lg">
                    <Heart className="w-6 h-6 fill-pink-500 text-pink-500" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Supportive speech bubble (follows the deer) */}
            <AnimatePresence>
              {msg && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.9 }}
                  transition={{ type: 'spring', bounce: 0.35, duration: 0.5 }}
                  className="pointer-events-none"
                  style={{ position: 'absolute', bottom: FRAME_H + 10, left: FRAME_W / 2, transform: 'translateX(-50%)' }}
                >
                  <div className="relative rounded-2xl bg-white/95 dark:bg-slate-900/90 backdrop-blur px-4 py-2 shadow-xl border border-primary/30 whitespace-nowrap">
                    <p className="text-sm font-bold text-foreground">{msg}</p>
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white/95 dark:bg-slate-900/90 rotate-45 border-r border-b border-primary/30" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Onboarding / controls box */}
      <AnimatePresence>
        {!introClosed && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute z-30"
            style={{ top: 'calc(env(safe-area-inset-top) + 24%)', left: '50%' }}
          >
            <div className="w-[300px] max-w-[86vw] rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl border border-primary/25 shadow-2xl px-5 py-4" style={{ transform: 'translateX(-50%)' }}>
              <button onClick={() => setIntroClosed(true)} className="absolute top-2 right-2 w-8 h-8 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center" aria-label="Close controls">
                <X className="w-4 h-4" />
              </button>
              <p className="text-xs font-black uppercase tracking-[0.25em] text-primary/70 mb-1.5">Your companion</p>
              <h3 className="text-lg font-black text-foreground">A friendly deer lives here 🌿</h3>
              <ul className="mt-2.5 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex gap-2"><span>👆</span><span>Tap the deer for a kind, supportive word.</span></li>
                <li className="flex gap-2"><span>✌️</span><span>Double-tap anywhere to call the deer over.</span></li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}