import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion';
import { X } from 'lucide-react';
import { getPetState, getPetMessage } from '@/lib/biomePet';

// Sprite sheet for the forest deer (2 rows × 8 columns = 16 frames, side view).
// The art faces LEFT, so we flip horizontally (scaleX -1) to face right.
const SHEET =
  'https://media.base44.com/images/public/699a08be47a8b2395f1aaece/36f96280c_ChatGPTImageAug14202604_58_57PM.png';
// Animated GIF used for the grazing + drinking behaviours (rendered with no
// background wrapper so the scene shows through; the GIF carries the motion).
const GRAZE_GIF =
  'https://media.base44.com/images/public/699a08be47a8b2395f1aaece/7498789d9_deer_animation_fixed_1.gif';
const COLS = 8;
const ROWS = 2;
const TOTAL = COLS * ROWS;
const FRAME_H = 130; // px height of the rendered deer

// Body postures for natural idle behaviour (pivot from the feet).
const POSTURES = {
  stand: { scaleY: 1, y: 0 },
  graze: { scaleY: 1, y: 0 },   // GIF carries the grazing motion (no body dip)
  drink: { scaleY: 1, y: 0 },   // GIF carries the drinking motion
  rest:  { scaleY: 1, y: 0 },   // no lean — rest stands neutral
};

// Obstacle layout inferred from the scene: trees frame the edges, pond sits
// in the upper-right with rocks around it, plus a couple scattered rocks/trees.
// All values are fractions of the stage. PickSafeTarget rejects points inside.
const POND_X = 0.55;   // pond begins at ~55% width
const POND_Y = 0.50;   // pond occupies the area above ~50% height on the right
const SCATTERED = [
  { cx: 0.16, cy: 0.62, r: 0.055 },
  { cx: 0.31, cy: 0.75, r: 0.055 },
  { cx: 0.47, cy: 0.66, r: 0.05 },
];

export default function BiomeDeer({ isOpen, moodEntries = [], todayTracker }) {
  const stageRef = useRef(null);
  const xMv = useMotionValue(0);
  const yMv = useMotionValue(0);
  const hopMv = useMotionValue(0);

  const [facing, setFacing] = useState(-1); // -1 = faces right (art drawn facing left)
  const [frame, setFrame] = useState(0);
  const [mode, setMode] = useState('idle'); // 'idle' | 'walking' | 'running'
  const [sheet, setSheet] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState('');
  const [introClosed, setIntroClosed] = useState(false);
  const [behavior, setBehavior] = useState('idle');   // scheduler state
  const [posture, setPosture] = useState('stand');

  const lastTap = useRef(0);
  const summonTarget = useRef({ x: 0, y: 0 });
  const moveCtrls = useRef([]);
  const dimsRef = useRef(0);   // frameW in px
  const moodRef = useRef('calm');

  // Deer frame geometry (derived once the sprite sheet has loaded).
  const cellW = sheet.w / COLS;
  const cellH = sheet.h / ROWS;
  const frameW = FRAME_H * (cellW / (cellH || 1));

  useEffect(() => { dimsRef.current = frameW; }, [frameW]);
  const mood = getPetState(moodEntries, todayTracker) || 'calm';
  useEffect(() => { moodRef.current = mood; }, [mood]);

  // Measure the sprite sheet once so frame slices fit any source resolution.
  useEffect(() => {
    const img = new Image();
    img.onload = () => setSheet({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = SHEET;
  }, []);

  // Show the intro box whenever the portal opens.
  useEffect(() => { if (isOpen) setIntroClosed(false); }, [isOpen]);

  // Place the deer in a safe grass spot once the stage + sprite sheet are ready.
  useEffect(() => {
    if (!stageRef.current || !sheet.w) return;
    const fw = (FRAME_H * sheet.w / COLS) / (sheet.h / ROWS || 1);
    const place = () => {
      const r = stageRef.current.getBoundingClientRect();
      xMv.set(Math.max(24, r.width * 0.28 - fw / 2));
      yMv.set(r.height * 0.6);
      setReady(true);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [sheet.w, sheet.h, xMv, yMv]);

  // Cycle sprite frames while moving; idle freezes on the standing frame.
  useEffect(() => {
    if (mode === 'idle') return;
    const interval = mode === 'running' ? 80 : 150;
    const id = setInterval(() => setFrame((f) => (f + 1) % TOTAL), interval);
    return () => clearInterval(id);
  }, [mode]);

  // Auto-dismiss the supportive comment after a few seconds.
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 5000);
    return () => clearTimeout(t);
  }, [msg]);

  const speak = (e) => {
    e?.stopPropagation();
    setMsg(getPetMessage(moodRef.current));
  };

  // --- Movement helpers -----------------------------------------------------

  const stopMove = () => {
    moveCtrls.current?.forEach((c) => { try { c.stop(); } catch { /* noop */ } });
    moveCtrls.current = [];
  };

  // Walk/run to a point; returns the duration in seconds.
  const animateMove = (tx, ty, m, onDone) => {
    const curX = xMv.get();
    const curY = yMv.get();
    setFacing(tx > curX ? -1 : 1); // art faces left → flip to face direction of travel
    setMode(m);
    const playful = moodRef.current === 'playful';
    const speed = m === 'running' ? 480 : (playful ? 200 : 130);
    const dist = Math.hypot(tx - curX, ty - curY);
    const cap = m === 'running' ? 3.5 : 9;
    const dur = Math.min(cap, Math.max(0.5, dist / speed));
    stopMove();
    moveCtrls.current = [
      animate(xMv, tx, { duration: dur, ease: [0.45, 0, 0.1, 1] }),
      animate(yMv, ty, { duration: dur, ease: [0.45, 0, 0.1, 1], onComplete: onDone }),
    ];
    return dur;
  };

  const doHop = () => animate(hopMv, [0, -32, 0], { duration: 0.45, ease: 'easeOut' });

  // A safe grazing/walking point on the grass, within the visible area and
  // away from the pond, its surrounding rocks, and scattered obstacles.
  const pickSafeTarget = (stage) => {
    const fw = dimsRef.current || 0;
    const left = Math.max(24, stage.width * 0.08);
    const right = Math.min(stage.width - fw - 24, stage.width * 0.56);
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
    x: Math.min(stage.width * 0.54, stage.width - (dimsRef.current || 0) - 24),
    y: stage.height * 0.5,
  });

  const weightsFor = (m) => {
    if (m === 'playful') return { walk: 0.5, graze: 0.25, drink: 0.15, rest: 0.1 };
    if (m === 'sleepy')  return { walk: 0.12, graze: 0.34, drink: 0.05, rest: 0.49 };
    if (m === 'waiting') return { walk: 0.28, graze: 0.4,  drink: 0.1,  rest: 0.22 };
    return { walk: 0.34, graze: 0.42, drink: 0.16, rest: 0.08 }; // calm (default)
  };

  const pickWeighted = (w) => {
    const entries = Object.entries(w);
    let r = Math.random() * entries.reduce((s, [, v]) => s + v, 0);
    for (const [k, v] of entries) { r -= v; if (r <= 0) return k; }
    return entries[0][0];
  };

  // --- Behaviour scheduler --------------------------------------------------

  useEffect(() => {
    if (!isOpen || !ready) return;
    const m = moodRef.current;

    if (behavior === 'idle') {
      const next = pickWeighted(weightsFor(m));
      const delay = m === 'sleepy' ? (1500 + Math.random() * 2500) : (500 + Math.random() * 900);
      const t = setTimeout(() => setBehavior(next), delay);
      return () => clearTimeout(t);
    }

    if (behavior === 'graze') {
      setMode('idle'); setFrame(0);
      setPosture('graze');
      const t = setTimeout(() => {
        setPosture('stand');
        setTimeout(() => setBehavior('idle'), 350);
      }, 2500 + Math.random() * 2500);
      return () => clearTimeout(t);
    }

    if (behavior === 'rest') {
      setMode('idle'); setFrame(0);
      setPosture('rest');
      const t = setTimeout(() => {
        setPosture('stand');
        setTimeout(() => setBehavior('idle'), 350);
      }, 3500 + Math.random() * 3000);
      return () => clearTimeout(t);
    }

    if (behavior === 'walk') {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) { setBehavior('idle'); return () => {}; }
      const tgt = pickSafeTarget(stage);
      const hopChance = m === 'playful' ? 0.5 : (m === 'sleepy' ? 0 : 0.12);
      const dur = animateMove(tgt.x, tgt.y, 'walking', () => {
        setMode('idle'); setFrame(0); setBehavior('idle');
      });
      if (Math.random() < hopChance) setTimeout(doHop, dur * 500);
      return () => stopMove();
    }

    if (behavior === 'drink') {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) { setBehavior('idle'); return () => {}; }
      const tgt = drinkPoint(stage);
      animateMove(tgt.x, tgt.y, 'walking', () => {
        setMode('idle'); setFrame(0);
        setPosture('drink');
        setTimeout(() => {
          setPosture('stand');
          setTimeout(() => setBehavior('idle'), 350);
        }, 3000 + Math.random() * 1500);
      });
      return () => stopMove();
    }

    if (behavior === 'summon') {
      animateMove(summonTarget.current.x, summonTarget.current.y, 'running', () => {
        setMode('idle'); setFrame(0); setBehavior('idle');
      });
      return () => stopMove();
    }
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
      setBehavior('summon');
    } else {
      lastTap.current = now;
    }
  };

  const col = frame % COLS;
  const row = Math.floor(frame / COLS);

  return (
    <div
      ref={stageRef}
      onPointerDown={handleStageTap}
      className="absolute inset-0 z-15 select-none"
      style={{ touchAction: 'manipulation' }}
    >
      {ready && (
        <motion.div style={{ x: xMv, y: yMv, position: 'absolute', top: 0, left: 0 }}>
          <div style={{ transform: `scaleX(${facing})`, position: 'relative' }}>
            <motion.div
              animate={POSTURES[posture]}
              transition={{ type: 'spring', stiffness: 130, damping: 16, mass: 0.8 }}
              style={{ transformOrigin: 'bottom center' }}
            >
              <motion.div style={{ y: hopMv }}>
                {(posture === 'graze' || posture === 'drink') ? (
                  <img
                    src={GRAZE_GIF}
                    alt="deer grazing"
                    draggable={false}
                    onPointerDown={speak}
                    style={{
                      width: frameW,
                      height: FRAME_H,
                      objectFit: 'contain',
                      cursor: 'pointer',
                      display: 'block',
                      mixBlendMode: 'multiply',
                      filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.28))',
                    }}
                  />
                ) : (
                  <div
                    onPointerDown={speak}
                    style={{
                      width: frameW,
                      height: FRAME_H,
                      cursor: 'pointer',
                      backgroundImage: `url(${SHEET})`,
                      backgroundSize: `${frameW * COLS}px ${FRAME_H * ROWS}px`,
                      backgroundPosition: `-${col * frameW}px -${row * FRAME_H}px`,
                      backgroundRepeat: 'no-repeat',
                      filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.28))',
                    }}
                  />
                )}
              </motion.div>
            </motion.div>
          </div>

          {/* Supportive speech bubble (follows the deer) */}
          <AnimatePresence>
            {msg && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.9 }}
                transition={{ type: 'spring', bounce: 0.35, duration: 0.5 }}
                className="pointer-events-none"
                style={{ position: 'absolute', bottom: FRAME_H + 10, left: frameW / 2, transform: 'translateX(-50%)' }}
              >
                <div className="relative rounded-2xl bg-white/95 dark:bg-slate-900/90 backdrop-blur px-4 py-2 shadow-xl border border-primary/30 whitespace-nowrap">
                  <p className="text-sm font-bold text-foreground">{msg}</p>
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white/95 dark:bg-slate-900/90 rotate-45 border-r border-b border-primary/30" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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