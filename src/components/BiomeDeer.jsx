import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion';
import { X } from 'lucide-react';
import { getPetState, getPetMessage } from '@/lib/biomePet';

// Two sprite sheets for the forest deer:
//  - RUN_SHEET: 2 rows × 8 cols (16 frames) — locomotion, side view, art faces LEFT.
//  - GRAZE_SHEET: 4 rows × 8 cols (32 frames) — grazing/drinking/looking poses.
const RUN_SHEET =
  'https://media.base44.com/images/public/699a08be47a8b2395f1aaece/36f96280c_ChatGPTImageAug14202604_58_57PM.png';
const GRAZE_SHEET =
  'https://media.base44.com/images/public/699a08be47a8b2395f1aaece/591b1315f_ChatGPTImageAug14202611_53_30PM.png';

const RUN_COLS = 8, RUN_ROWS = 2;
const GRAZE_COLS = 8, GRAZE_ROWS = 4;
// Head-up standing pose (forward-facing), shown as the transition frame right
// before the deer starts walking again after grazing/drinking.
const STAND_SHEET =
  'https://media.base44.com/images/public/699a08be47a8b2395f1aaece/a4539261d_deer_animation_1.gif';
const STAND_COLS = 1, STAND_ROWS = 1;
const FRAME_H = 130; // px height of the rendered deer

const RUN_FRAMES = Array.from({ length: RUN_COLS * RUN_ROWS }, (_, i) => i);
// Side-profile grazing sequence (row index 1, cols 0..4): head lowers then rises.
const GRAZE_CYCLE = [8, 9, 10, 11, 12, 11, 10, 9];
// Drinking dip — lingers in the deepest frames near the water.
const DRINK_CYCLE = [9, 11, 12, 12, 11, 12, 11, 10];

// Obstacle layout inferred from the scene: trees frame the edges, pond sits in
// the upper-right surrounded by rocks, plus a couple scattered rocks/trees.
// All values are fractions of the stage. pickSafeTarget rejects points inside.
const POND_X = 0.55;   // pond begins at ~55% width
const POND_Y = 0.5;     // pond occupies the area above ~50% height on the right
const SCATTERED = [
  { cx: 0.16, cy: 0.62, r: 0.055 },
  { cx: 0.31, cy: 0.75, r: 0.055 },
  { cx: 0.47, cy: 0.66, r: 0.05 },
];

export default function BiomeDeer({ isOpen, moodEntries = [], todayTracker }) {
  const stageRef = useRef(null);
  const xMv = useMotionValue(0); // center X
  const yMv = useMotionValue(0); // feet (ground line) Y
  const hopMv = useMotionValue(0);

  const [facing, setFacing] = useState(-1); // -1 = faces right (run/graze art faces left)
  const [frame, setFrame] = useState(0);
  const [runSheet, setRunSheet] = useState({ w: 0, h: 0 });
  const [grazeSheet, setGrazeSheet] = useState({ w: 0, h: 0 });
  const [standSheet, setStandSheet] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState('');
  const [introClosed, setIntroClosed] = useState(false);
  const [behavior, setBehavior] = useState('idle'); // scheduler state

  const lastTap = useRef(0);
  const summonTarget = useRef({ x: 0, y: 0 });
  const moveCtrls = useRef([]);
  const holdRef = useRef(null);
  const pendingMoveRef = useRef('walk'); // behavior to run after the head-up transition
  const moodRef = useRef('calm');

  // Per-sheet frame widths (px) at our fixed FRAME_H.
  const runW = (FRAME_H * (runSheet.w / RUN_COLS)) / (runSheet.h / RUN_ROWS || 1);
  const grazeW = (FRAME_H * (grazeSheet.w / GRAZE_COLS)) / (grazeSheet.h / GRAZE_ROWS || 1);
  const standW = (FRAME_H * (standSheet.w / STAND_COLS)) / (standSheet.h / STAND_ROWS || 1);

  const mood = getPetState(moodEntries, todayTracker) || 'calm';
  useEffect(() => { moodRef.current = mood; }, [mood]);

  // Load both sprite sheets.
  useEffect(() => {
    const img = new Image();
    img.onload = () => setRunSheet({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = RUN_SHEET;
  }, []);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setGrazeSheet({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = GRAZE_SHEET;
  }, []);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setStandSheet({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = STAND_SHEET;
  }, []);

  // Show the intro box whenever the portal opens.
  useEffect(() => { if (isOpen) setIntroClosed(false); }, [isOpen]);

  // Place the deer on the grass once the run sheet + stage are ready.
  useEffect(() => {
    if (!stageRef.current || !runSheet.w) return;
    const fw = (FRAME_H * runSheet.w / RUN_COLS) / (runSheet.h / RUN_ROWS || 1);
    const place = () => {
      const r = stageRef.current.getBoundingClientRect();
      xMv.set(r.width * 0.32);
      yMv.set(r.height * 0.72);
      setReady(true);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [runSheet.w, runSheet.h, xMv, yMv]);

  // Auto-dismiss the supportive comment after a few seconds.
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 5000);
    return () => clearTimeout(t);
  }, [msg]);

  // Per-behavior frame plan: which sheet + frame sequence + cycle speed.
  const plan = useMemo(() => {
    switch (behavior) {
      case 'walk':    return { sheet: 'run', seq: RUN_FRAMES, interval: 150 };
      case 'summon':  return { sheet: 'run', seq: RUN_FRAMES, interval: 80 };
      case 'graze':   return { sheet: 'graze', seq: GRAZE_CYCLE, interval: 650 };
      case 'drink':   return { sheet: 'graze', seq: DRINK_CYCLE, interval: 700 };
      case 'headup':  return { sheet: 'stand', seq: [0], interval: 0 };
      case 'rest':    return { sheet: 'run', seq: [0], interval: 0 };
      default:        return { sheet: 'run', seq: [0], interval: 0 };
    }
  }, [behavior]);

  // Cycle through the plan's frame sequence.
  useEffect(() => {
    setFrame(plan.seq[0] ?? 0);
    if (!plan.interval) return;
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % plan.seq.length;
      setFrame(plan.seq[i]);
    }, plan.interval);
    return () => clearInterval(id);
  }, [plan]);

  const speak = (e) => {
    e?.stopPropagation();
    setMsg(getPetMessage(moodRef.current));
  };

  // --- Movement helpers -----------------------------------------------------

  const stopMove = () => {
    moveCtrls.current?.forEach((c) => { try { c.stop(); } catch { /* noop */ } });
    moveCtrls.current = [];
    if (holdRef.current) { clearTimeout(holdRef.current); holdRef.current = null; }
  };

  // Walk/run to a center+feet point; returns the duration in seconds.
  const animateMove = (tx, ty, m, onDone) => {
    const curX = xMv.get();
    setFacing(tx > curX ? -1 : 1); // art faces left → flip to face direction of travel
    const playful = moodRef.current === 'playful';
    const speed = m === 'running' ? 480 : (playful ? 200 : 130);
    const dist = Math.hypot(tx - curX, ty - yMv.get());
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

  // A safe grazing/walking point on the grass, within the visible area, away
  // from the pond, its surrounding rocks, and scattered obstacles.
  const pickSafeTarget = (stage) => {
    const fw = runW || 80;
    const left = fw / 2 + 24;
    const right = Math.max(left + 1, stage.width - fw / 2 - 24);
    const top = stage.height * 0.54;
    const bot = Math.min(stage.height * 0.82, stage.height - 24);
    for (let i = 0; i < 14; i++) {
      const cx = left + Math.random() * (right - left);
      const cy = top + Math.random() * (bot - top);
      const fx = cx / stage.width;
      const fy = cy / stage.height;
      if (fx > POND_X && fy < POND_Y) continue;        // pond (upper-right)
      let blocked = false;
      for (const c of SCATTERED) {
        if (Math.hypot(fx - c.cx, fy - c.cy) < c.r) { blocked = true; break; }
      }
      if (!blocked) return { x: cx, y: cy };
    }
    return { x: stage.width * 0.32, y: stage.height * 0.72 };
  };

  // The shoreline just below-left of the pond, where the deer comes to drink.
  const drinkPoint = (stage) => ({
    x: Math.min(stage.width * 0.5, stage.width - (runW || 80) / 2 - 24),
    y: stage.height * 0.5,
  });

  const weightsFor = (m) => {
    if (m === 'playful') return { walk: 0.5, graze: 0.25, drink: 0.15, rest: 0.1 };
    if (m === 'sleepy')  return { walk: 0.12, graze: 0.34, drink: 0.05, rest: 0.49 };
    if (m === 'waiting') return { walk: 0.28, graze: 0.4,  drink: 0.1,  rest: 0.22 };
    return { walk: 0.34, graze: 0.42, drink: 0.16, rest: 0.08 }; // calm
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
      const t = setTimeout(() => {
        // Raise the head (head-up pose) before any movement begins.
        if (next === 'walk' || next === 'drink') {
          pendingMoveRef.current = next;
          setBehavior('headup');
        } else {
          setBehavior(next);
        }
      }, delay);
      return () => clearTimeout(t);
    }

    if (behavior === 'graze') {
      holdRef.current = setTimeout(() => setBehavior('idle'), 2500 + Math.random() * 2500);
      return () => stopMove();
    }

    if (behavior === 'rest') {
      holdRef.current = setTimeout(() => setBehavior('idle'), 3500 + Math.random() * 3000);
      return () => stopMove();
    }

    if (behavior === 'headup') {
      // Brief head-up pause, then begin the pending movement (walk/drink).
      holdRef.current = setTimeout(() => setBehavior(pendingMoveRef.current || 'walk'), 600);
      return () => stopMove();
    }

    if (behavior === 'walk') {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) { setBehavior('idle'); return () => {}; }
      const tgt = pickSafeTarget(stage);
      const hopChance = m === 'playful' ? 0.5 : (m === 'sleepy' ? 0 : 0.12);
      const dur = animateMove(tgt.x, tgt.y, 'walking', () => setBehavior('idle'));
      if (Math.random() < hopChance) setTimeout(doHop, dur * 500);
      return () => stopMove();
    }

    if (behavior === 'drink') {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) { setBehavior('idle'); return () => {}; }
      const tgt = drinkPoint(stage);
      animateMove(tgt.x, tgt.y, 'walking', () => {
        holdRef.current = setTimeout(() => setBehavior('idle'), 3000 + Math.random() * 1500);
      });
      return () => stopMove();
    }

    if (behavior === 'summon') {
      animateMove(summonTarget.current.x, summonTarget.current.y, 'running', () => setBehavior('idle'));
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

  // Active sheet geometry for rendering.
  const sheetKind = plan.sheet; // 'run' | 'graze' | 'stand'
  const cols = sheetKind === 'graze' ? GRAZE_COLS : sheetKind === 'stand' ? STAND_COLS : RUN_COLS;
  const rows = sheetKind === 'graze' ? GRAZE_ROWS : sheetKind === 'stand' ? STAND_ROWS : RUN_ROWS;
  const sheetUrl = sheetKind === 'graze' ? GRAZE_SHEET : sheetKind === 'stand' ? STAND_SHEET : RUN_SHEET;
  const w = sheetKind === 'graze' ? grazeW : sheetKind === 'stand' ? (standW || runW) : runW;
  const col = frame % cols;
  const row = Math.floor(frame / cols);

  return (
    <div
      ref={stageRef}
      onPointerDown={handleStageTap}
      className="absolute inset-0 z-15 select-none"
      style={{ touchAction: 'manipulation' }}
    >
      {ready && w > 0 && (
        <motion.div style={{ x: xMv, y: yMv, position: 'absolute', top: 0, left: 0 }}>
          <motion.div style={{ y: hopMv }}>
            <div style={{ transform: `scaleX(${facing})` }}>
              <div
                onPointerDown={speak}
                style={{
                  position: 'absolute',
                  left: -w / 2,
                  top: -FRAME_H,
                  width: w,
                  height: FRAME_H,
                  cursor: 'pointer',
                  backgroundImage: `url(${sheetUrl})`,
                  backgroundSize: `${w * cols}px ${FRAME_H * rows}px`,
                  backgroundPosition: `-${col * w}px -${row * FRAME_H}px`,
                  backgroundRepeat: 'no-repeat',
                  filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.28))',
                  transformOrigin: 'bottom center',
                }}
              />
            </div>
          </motion.div>

          {/* Supportive speech bubble */}
          <AnimatePresence>
            {msg && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.9 }}
                transition={{ type: 'spring', bounce: 0.35, duration: 0.5 }}
                className="pointer-events-none"
                style={{ position: 'absolute', left: 0, bottom: FRAME_H + 10, transform: 'translateX(-50%)' }}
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