import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion';
import { X } from 'lucide-react';
import { getPetState, getPetMessage } from '@/lib/biomePet';

// Sprite sheet for the forest deer (2 rows × 8 columns = 16 run frames, side view).
// The sheet is measured on load so frame slicing stays correct regardless of the
// source resolution; the deer flips horizontally based on travel direction.
const SHEET =
  'https://media.base44.com/images/public/699a08be47a8b2395f1aaece/36f96280c_ChatGPTImageAug14202604_58_57PM.png';
const COLS = 8;
const ROWS = 2;
const TOTAL = COLS * ROWS;
const FRAME_H = 130; // px height of the rendered deer

export default function BiomeDeer({ isOpen, moodEntries = [], todayTracker }) {
  const stageRef = useRef(null);
  const xMv = useMotionValue(0);
  const yMv = useMotionValue(0);

  const [facing, setFacing] = useState(-1); // -1 = faces right (art drawn facing left)
  const [frame, setFrame] = useState(0);
  const [mode, setMode] = useState('idle'); // 'idle' | 'walking' | 'running'
  const [sheet, setSheet] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState('');
  const [introClosed, setIntroClosed] = useState(false);
  const lastTap = useRef(0);

  // Deer frame geometry (derived once the sprite sheet has loaded).
  const cellW = sheet.w / COLS;
  const cellH = sheet.h / ROWS;
  const frameW = FRAME_H * (cellW / (cellH || 1));

  // Measure the sprite sheet once so frame slices fit any source resolution.
  useEffect(() => {
    const img = new Image();
    img.onload = () => setSheet({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = SHEET;
  }, []);

  // Show the intro box whenever the portal opens.
  useEffect(() => {
    if (isOpen) setIntroClosed(false);
  }, [isOpen]);

  // Place the deer centred once the stage + sprite sheet are ready.
  useEffect(() => {
    if (!stageRef.current || !sheet.w) return;
    const frameW = FRAME_H * (sheet.w / COLS) / (sheet.h / ROWS);
    const place = () => {
      const r = stageRef.current.getBoundingClientRect();
      xMv.set(r.width / 2 - frameW / 2);
      yMv.set(r.height * 0.58);
      setReady(true);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [sheet.w, sheet.h, xMv, yMv]);

  // Cycle sprite frames while moving; idle freezes on the standing frame.
  useEffect(() => {
    if (mode === 'idle') return;
    const interval = mode === 'running' ? 80 : 140; // run ~12.5fps, walk ~7fps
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
    setMsg(getPetMessage(getPetState(moodEntries, todayTracker)));
  };

  const moveTo = (tx, ty, m = 'running') => {
    if (!sheet.h) return;
    const curX = xMv.get();
    const curY = yMv.get();
    const dir = tx > curX ? -1 : 1; // art faces left, so flip to face the travel direction
    setFacing(dir);
    setMode(m);
    const speed = m === 'running' ? 480 : 200; // px per second
    const dist = Math.hypot(tx - curX, ty - curY);
    const cap = m === 'running' ? 3.5 : 6;
    const dur = Math.min(cap, Math.max(0.6, dist / speed));
    animate(xMv, tx, { duration: dur, ease: [0.4, 0, 0.1, 1] });
    animate(yMv, ty, {
      duration: dur,
      ease: [0.4, 0, 0.1, 1],
      onComplete: () => {
        setMode('idle');
        setFrame(0);
      },
    });
  };

  // Autonomous wandering — the deer strolls around the scene on its own.
  useEffect(() => {
    if (!isOpen || !ready || mode !== 'idle') return;
    const t = setTimeout(() => {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) return;
      const marginX = frameW + 16;
      const targetX = marginX + Math.random() * Math.max(0, stage.width - 2 * marginX);
      const minY = stage.height * 0.42;
      const maxY = Math.max(minY, stage.height * 0.82 - FRAME_H);
      const targetY = minY + Math.random() * (maxY - minY);
      moveTo(targetX, targetY, 'walking');
    }, 800 + Math.random() * 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, ready, mode, frameW]);

  // Manual double-tap detection that works for both mouse + touch.
  const handleStageTap = (e) => {
    const now = Date.now();
    const r = stageRef.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (now - lastTap.current < 320) {
      lastTap.current = 0;
      moveTo(x, y);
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
          {/* Deer sprite */}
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
              transform: `scaleX(${facing})`,
              filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.28))',
            }}
          />

          {/* Supportive speech bubble (follows the deer) */}
          <AnimatePresence>
            {msg && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.9 }}
                transition={{ type: 'spring', bounce: 0.35, duration: 0.5 }}
                className="pointer-events-none"
                style={{
                  position: 'absolute',
                  bottom: FRAME_H + 10,
                  left: frameW / 2,
                  transform: 'translateX(-50%)',
                }}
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
            <div
              className="w-[300px] max-w-[86vw] rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl border border-primary/25 shadow-2xl px-5 py-4"
              style={{ transform: 'translateX(-50%)' }}
            >
              <button
                onClick={() => setIntroClosed(true)}
                className="absolute top-2 right-2 w-8 h-8 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center"
                aria-label="Close controls"
              >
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