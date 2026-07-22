import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WinEmoji from '@/components/WinEmoji';

// ---- BOX BREATHING ----
function BoxBreathing() {
  const DURATION = 4000; // ms per side
  const steps = [
    { label: 'Breathe In', color: '#60a5fa' },
    { label: 'Hold', color: '#a78bfa' },
    { label: 'Breathe Out', color: '#34d399' },
    { label: 'Hold', color: '#c4b5fd' },
  ];

  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0); // 0→1 continuous
  const [countdown, setCountdown] = useState(4);
  const startRef = useRef(Date.now());
  const rafRef = useRef(null);

  useEffect(() => {
    startRef.current = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startRef.current;
      const p = Math.min(elapsed / DURATION, 1);
      setProgress(p);
      setCountdown(Math.ceil((1 - p) * 4) || 1);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setStep(s => (s + 1) % 4);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [step]);

  const cur = steps[step];
  const size = 200;
  const pad = 28;
  const s = size - pad * 2;

  const sides = [
    [pad,     pad,     pad + s, pad    ],
    [pad + s, pad,     pad + s, pad + s],
    [pad + s, pad + s, pad,     pad + s],
    [pad,     pad + s, pad,     pad    ],
  ];

  const completedSides = Array.from({ length: step }, (_, i) => sides[i]);
  const [x1, y1, x2, y2] = sides[step];
  const cx = x1 + (x2 - x1) * progress;
  const cy = y1 + (y2 - y1) * progress;

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <svg width={size} height={size}>
        <rect x={pad} y={pad} width={s} height={s} rx="12" fill="none" stroke="#e2e8f0" strokeWidth="5" />
        {[[pad,pad],[pad+s,pad],[pad+s,pad+s],[pad,pad+s]].map(([dx,dy],i) => (
          <circle key={i} cx={dx} cy={dy} r="5" fill={i <= step ? cur.color : '#e2e8f0'} />
        ))}
        {completedSides.map(([lx1,ly1,lx2,ly2], i) => (
          <line key={i} x1={lx1} y1={ly1} x2={lx2} y2={ly2}
            stroke={steps[i].color} strokeWidth="5" strokeLinecap="round" />
        ))}
        <line x1={x1} y1={y1} x2={cx} y2={cy}
          stroke={cur.color} strokeWidth="5" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="9" fill={cur.color} opacity="0.3" />
        <circle cx={cx} cy={cy} r="6" fill={cur.color} />
        <text x={size/2} y={size/2 - 8} textAnchor="middle"
          fill={cur.color} fontSize="30" fontWeight="bold">{countdown}</text>
        <text x={size/2} y={size/2 + 14} textAnchor="middle"
          fill="#64748b" fontSize="11">{cur.label}</text>
      </svg>
      <div className="flex gap-2">
        {steps.map((st, i) => (
          <div key={i} className="w-3 h-3 rounded-full transition-all duration-500"
            style={{ background: i === step ? st.color : '#e2e8f0', transform: i === step ? 'scale(1.3)' : 'scale(1)' }} />
        ))}
      </div>
      <p className="text-xs text-slate-500">Follow the dot around the box — 4 counts per side</p>
    </div>
  );
}

// ---- 4-7-8 BREATHING ----
function Breathing478() {
  const [phase, setPhase] = useState('inhale');
  const [count, setCount] = useState(4);
  const phases = [
    { id: 'inhale', label: 'Breathe In', duration: 4, color: '#60a5fa', scale: 1.4 },
    { id: 'hold', label: 'Hold', duration: 7, color: '#a78bfa', scale: 1.4 },
    { id: 'exhale', label: 'Breathe Out', duration: 8, color: '#34d399', scale: 0.7 },
  ];

  useEffect(() => {
    const cur = phases.find(p => p.id === phase);
    setCount(cur.duration);
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev <= 1) {
          const idx = phases.findIndex(p => p.id === phase);
          const next = phases[(idx + 1) % 3];
          setPhase(next.id);
          return next.duration;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  const cur = phases.find(p => p.id === phase);

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <motion.div
        animate={{ scale: cur.scale }}
        transition={{ duration: cur.duration, ease: 'easeInOut' }}
        className="w-36 h-36 rounded-full flex flex-col items-center justify-center shadow-lg"
        style={{ background: `radial-gradient(circle, ${cur.color}33, ${cur.color}99)`, border: `4px solid ${cur.color}` }}
      >
        <span className="text-3xl font-bold" style={{ color: cur.color }}>{count}</span>
        <span className="text-xs text-slate-600 mt-1">{cur.label}</span>
      </motion.div>
      <div className="flex gap-3 items-center">
        {phases.map(p => (
          <div key={p.id} className="flex flex-col items-center gap-1">
            <div className="w-2 h-2 rounded-full transition-all duration-500"
              style={{ background: p.id === phase ? p.color : '#e2e8f0', transform: p.id === phase ? 'scale(1.5)' : 'scale(1)' }} />
            <span className="text-xs text-slate-400">{p.duration}s</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">The 4-7-8 pattern activates your calm response</p>
    </div>
  );
}

// ---- DEEP BELLY / TACTICAL BREATHING (same pattern, configurable) ----
function SimpleBreath({ inCount = 4, holdCount = 0, outCount = 6, label = '' }) {
  const phases = [
    { id: 'inhale', label: 'Breathe In', duration: inCount, color: '#60a5fa' },
    ...(holdCount > 0 ? [{ id: 'hold', label: 'Hold', duration: holdCount, color: '#a78bfa' }] : []),
    { id: 'exhale', label: 'Breathe Out', duration: outCount, color: '#34d399' },
    ...(holdCount > 0 ? [{ id: 'hold2', label: 'Hold', duration: holdCount, color: '#c4b5fd' }] : []),
  ];
  const [stepIdx, setStepIdx] = useState(0);
  const [count, setCount] = useState(phases[0].duration);

  useEffect(() => {
    setCount(phases[stepIdx].duration);
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev <= 1) {
          setStepIdx(s => (s + 1) % phases.length);
          return phases[(stepIdx + 1) % phases.length].duration;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [stepIdx]);

  const cur = phases[stepIdx];
  const isExpanding = cur.id === 'inhale';
  const isHolding = cur.id === 'hold' || cur.id === 'hold2';
  const scale = isExpanding ? 1.4 : isHolding ? 1.4 : 0.75;

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <motion.div
        animate={{ scale }}
        transition={{ duration: cur.duration, ease: 'easeInOut' }}
        className="w-32 h-32 rounded-full flex flex-col items-center justify-center shadow-lg"
        style={{ background: `radial-gradient(circle, ${cur.color}33, ${cur.color}88)`, border: `4px solid ${cur.color}` }}
      >
        <span className="text-3xl font-bold" style={{ color: cur.color }}>{count}</span>
        <span className="text-xs text-slate-600 mt-1">{cur.label}</span>
      </motion.div>
      {label && <p className="text-xs text-slate-500 text-center">{label}</p>}
    </div>
  );
}

// ---- 5-4-3-2-1 GROUNDING ----
function Grounding54321() {
  const senses = [
    { n: 5, sense: 'See', icon: '👀', color: '#60a5fa', prompt: 'Name 5 things you can see right now' },
    { n: 4, sense: 'Touch', icon: '🤲', color: '#a78bfa', prompt: 'Name 4 things you can physically feel' },
    { n: 3, sense: 'Hear', icon: '👂', color: '#34d399', prompt: 'Name 3 things you can hear' },
    { n: 2, sense: 'Smell', icon: '👃', color: '#c4b5fd', prompt: 'Name 2 things you can smell' },
    { n: 1, sense: 'Taste', icon: '👅', color: '#f472b6', prompt: 'Name 1 thing you can taste' },
  ];
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <AnimatePresence mode="wait">
        <motion.div key={active}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
          className="text-center p-4 rounded-2xl w-full"
          style={{ background: `${senses[active].color}22`, border: `2px solid ${senses[active].color}` }}>
          <div className="mb-2"><WinEmoji emoji={senses[active].icon} size={36} className="inline-block align-middle" /></div>
          <div className="text-2xl font-bold mb-1" style={{ color: senses[active].color }}>{senses[active].n} things to {senses[active].sense}</div>
          <p className="text-sm text-slate-600">{senses[active].prompt}</p>
        </motion.div>
      </AnimatePresence>
      <div className="flex gap-2 mt-2">
        {senses.map((s, i) => (
          <button key={i} onClick={() => setActive(i)}
            className="w-8 h-8 rounded-full text-sm font-bold transition-all"
            style={{ background: i <= active ? s.color : '#e2e8f0', color: i <= active ? 'white' : '#94a3b8', transform: i === active ? 'scale(1.2)' : 'scale(1)' }}>
            {s.n}
          </button>
        ))}
      </div>
      <div className="flex gap-2 mt-1">
        {active < 4 ? (
          <button onClick={() => setActive(a => Math.min(a + 1, 4))}
            className="px-4 py-1 rounded-full text-xs font-semibold text-white"
            style={{ background: senses[active].color }}>
            Done with {senses[active].n} →
          </button>
        ) : (
          <button onClick={() => setActive(0)}
            className="px-4 py-1 rounded-full text-xs font-semibold text-white bg-emerald-500">
            Start Over ✓
          </button>
        )}
      </div>
    </div>
  );
}

// ---- PROGRESSIVE MUSCLE RELAXATION ----
function ProgressiveMuscle() {
  const groups = [
    { name: 'Toes & Feet', icon: '🦶' },
    { name: 'Calves', icon: '🦵' },
    { name: 'Thighs', icon: '💪' },
    { name: 'Belly', icon: '🫁' },
    { name: 'Hands', icon: '✋' },
    { name: 'Shoulders', icon: '🙆' },
    { name: 'Face & Jaw', icon: '😬' },
  ];
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState('tense'); // tense or release
  const [count, setCount] = useState(5);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev <= 1) {
          if (phase === 'tense') {
            setPhase('release');
            return 10;
          } else {
            if (step < groups.length - 1) {
              setStep(s => s + 1);
              setPhase('tense');
              return 5;
            }
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, step]);

  const done = step >= groups.length - 1 && phase === 'release' && count <= 1;
  const color = phase === 'tense' ? '#c4b5fd' : '#34d399';

  return (
    <div className="flex flex-col items-center gap-3 py-4">
      {done ? (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
          <div className="text-5xl mb-2"><WinEmoji emoji="✨" size={48} className="inline-block align-middle" /></div>
          <p className="font-bold text-emerald-600">All done! Feel the relaxation.</p>
          <button onClick={() => { setStep(0); setPhase('tense'); setCount(5); }}
            className="mt-3 px-4 py-1 rounded-full text-xs bg-emerald-500 text-white">Restart</button>
        </motion.div>
      ) : (
        <>
          <div className="w-full bg-slate-100 rounded-full h-2 mb-1">
            <div className="h-2 rounded-full transition-all duration-500"
              style={{ width: `${((step) / groups.length) * 100}%`, background: '#60a5fa' }} />
          </div>
          <motion.div key={`${step}-${phase}`}
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            className="text-6xl"><WinEmoji emoji={groups[step].icon} size={56} className="inline-block align-middle" /></motion.div>
          <div className="text-xl font-bold text-slate-800">{groups[step].name}</div>
          <div className="w-24 h-24 rounded-full flex flex-col items-center justify-center shadow-md"
            style={{ background: `${color}22`, border: `4px solid ${color}` }}>
            <span className="text-3xl font-bold" style={{ color }}>{count}</span>
            <span className="text-xs text-slate-600">{phase === 'tense' ? 'Tense' : 'Release'}</span>
          </div>
          <p className="text-xs text-slate-500 text-center">
            {phase === 'tense' ? `Tense your ${groups[step].name} tightly!` : `Release and feel the relaxation flow through your ${groups[step].name}`}
          </p>
        </>
      )}
    </div>
  );
}

// ---- MOVEMENT / JUMPING JACKS TIMER ----
function MovementTimer() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(300);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) { setRunning(false); setDone(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const progress = ((300 - seconds) / 300) * 100;

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <motion.div animate={{ scale: running ? [1, 1.05, 1] : 1 }}
        transition={{ repeat: running ? Infinity : 0, duration: 0.5 }}
        className="text-6xl"><WinEmoji emoji={done ? '🎉' : running ? '🏃' : '🧘'} size={56} className="inline-block align-middle" /></motion.div>
      <div className="w-32 h-32 rounded-full flex items-center justify-center shadow-lg relative"
        style={{ background: 'linear-gradient(135deg, #34d399, #10b981)' }}>
        <span className="text-3xl font-bold text-white">{m}:{s.toString().padStart(2, '0')}</span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-2">
        <div className="h-2 rounded-full bg-emerald-400 transition-all duration-1000"
          style={{ width: `${progress}%` }} />
      </div>
      {done ? (
        <div className="text-center">
          <p className="font-bold text-emerald-600 inline-flex items-center gap-1">Amazing! 5 minutes complete! <WinEmoji emoji="🏆" size={16} className="inline-block align-middle" /></p>
          <button onClick={() => { setSeconds(300); setDone(false); }}
            className="mt-2 px-4 py-1 rounded-full text-xs bg-emerald-500 text-white">Go Again</button>
        </div>
      ) : (
        <button onClick={() => setRunning(r => !r)}
          className="px-6 py-2 rounded-full font-semibold text-white transition-all"
          style={{ background: running ? '#c4b5fd' : '#34d399' }}>
          {running ? <><WinEmoji emoji="⏸" size={12} className="inline-block align-middle" /> Pause</> : seconds === 300 ? <><WinEmoji emoji="▶" size={12} className="inline-block align-middle" /> Start 5-Min Movement</> : <><WinEmoji emoji="▶" size={12} className="inline-block align-middle" /> Resume</>}
        </button>
      )}
      <p className="text-xs text-slate-500">Dance, do jumping jacks, or walk in place!</p>
    </div>
  );
}

// ---- MEDITATION FOCUS ----
function MeditationFocus() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(300);
  const [breathPhase, setBreathPhase] = useState('in');

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds(p => Math.max(0, p - 1)), 1000);
    const breath = setInterval(() => setBreathPhase(p => p === 'in' ? 'out' : 'in'), 4000);
    return () => { clearInterval(timer); clearInterval(breath); };
  }, [running]);

  const m = Math.floor(seconds / 60);
  const s = seconds % 60;

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <motion.div
        animate={{ scale: running ? (breathPhase === 'in' ? 1.3 : 0.8) : 1 }}
        transition={{ duration: 4, ease: 'easeInOut' }}
        className="w-32 h-32 rounded-full flex flex-col items-center justify-center"
        style={{ background: 'radial-gradient(circle, #a78bfa44, #7c3aed88)', border: '4px solid #a78bfa' }}
      >
        <WinEmoji emoji="🧘" size={20} className="inline-block align-middle" />
        {running && <span className="text-xs text-purple-700 mt-1">{breathPhase === 'in' ? 'In...' : 'Out...'}</span>}
      </motion.div>
      <div className="text-2xl font-bold text-slate-700">{m}:{s.toString().padStart(2, '0')}</div>
      <button onClick={() => setRunning(r => !r)}
        className="px-6 py-2 rounded-full font-semibold text-white"
        style={{ background: running ? '#c4b5fd' : '#a78bfa' }}>
        {running ? <><WinEmoji emoji="⏸" size={12} className="inline-block align-middle" /> Pause</> : seconds === 300 ? <><WinEmoji emoji="▶" size={12} className="inline-block align-middle" /> Begin Meditation</> : <><WinEmoji emoji="▶" size={12} className="inline-block align-middle" /> Resume</>}
      </button>
      <p className="text-xs text-slate-500 text-center">Close your eyes and focus on each breath</p>
    </div>
  );
}

// ---- SAFE PLACE VISUALIZATION ----
function SafePlace() {
  const scenes = [
    { label: 'Forest', bg: 'from-green-100 to-emerald-200', emoji: '🌲', sounds: 'Birds chirping, rustling leaves, soft wind' },
    { label: 'Beach', bg: 'from-sky-100 to-blue-200', emoji: '🌊', sounds: 'Waves crashing, seagulls, warm breeze' },
    { label: 'Mountains', bg: 'from-slate-100 to-indigo-200', emoji: '🏔️', sounds: 'Silence, distant stream, fresh air' },
    { label: 'Garden', bg: 'from-pink-100 to-rose-200', emoji: '🌸', sounds: 'Bees humming, flowers, warm sun' },
  ];
  const [selected, setSelected] = useState(null);
  const [seconds, setSeconds] = useState(300);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || seconds <= 0) return;
    const t = setInterval(() => setSeconds(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);

  const scene = scenes[selected];
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;

  if (selected === null) return (
    <div className="flex flex-col gap-3 py-4">
      <p className="text-sm text-center text-slate-600 mb-2">Choose your peaceful place:</p>
      <div className="grid grid-cols-2 gap-3">
        {scenes.map((sc, i) => (
          <button key={i} onClick={() => setSelected(i)}
            className={`p-4 rounded-xl text-center bg-gradient-to-br ${sc.bg} hover:shadow-md transition-all`}>
            <div className="text-3xl mb-1"><WinEmoji emoji={sc.emoji} size={28} className="inline-block align-middle" /></div>
            <div className="text-sm font-semibold text-slate-700">{sc.label}</div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`flex flex-col items-center gap-4 py-4 rounded-xl bg-gradient-to-br ${scene.bg} p-4`}>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-6xl"><WinEmoji emoji={scene.emoji} size={56} className="inline-block align-middle" /></motion.div>
      <h3 className="font-bold text-slate-700 text-lg">{scene.label}</h3>
      <p className="text-xs text-slate-600 text-center italic">"{scene.sounds}"</p>
      <div className="text-2xl font-bold text-slate-700">{m}:{s.toString().padStart(2, '0')}</div>
      <div className="flex gap-2">
        <button onClick={() => setRunning(r => !r)}
          className="px-4 py-1 rounded-full text-xs font-semibold bg-white/60 text-slate-700">
          {running ? <><WinEmoji emoji="⏸" size={12} className="inline-block align-middle" /> Pause</> : <><WinEmoji emoji="▶" size={12} className="inline-block align-middle" /> Start</>}
        </button>
        <button onClick={() => { setSelected(null); setSeconds(300); setRunning(false); }}
          className="px-4 py-1 rounded-full text-xs font-semibold bg-white/60 text-slate-700">← Back</button>
      </div>
      <p className="text-xs text-slate-500 text-center">Imagine every detail. What do you see, smell, feel?</p>
    </div>
  );
}

// ---- TECH DETOX 1HR TIMER ----
function TechDetoxTimer() {
  const TOTAL = 3600;
  const [seconds, setSeconds] = useState(TOTAL);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) { setRunning(false); setDone(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const progress = ((TOTAL - seconds) / TOTAL) * 100;

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <motion.div animate={{ scale: done ? [1, 1.2, 1] : 1 }} className="text-6xl">
        <WinEmoji emoji={done ? '🎉' : running ? '📵' : '📱'} size={56} className="inline-block align-middle" />
      </motion.div>
      <div className="w-36 h-36 rounded-full flex items-center justify-center shadow-lg"
        style={{ background: 'linear-gradient(135deg, #64748b, #334155)' }}>
        <span className="text-xl font-bold text-white">
          {h}:{m.toString().padStart(2,'0')}:{s.toString().padStart(2,'0')}
        </span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-2">
        <div className="h-2 rounded-full bg-slate-500 transition-all duration-1000" style={{ width: `${progress}%` }} />
      </div>
      {done ? (
        <div className="text-center">
          <p className="font-bold text-slate-700 inline-flex items-center gap-1">1 hour screen-free! <WinEmoji emoji="🏆" size={16} className="inline-block align-middle" /> Amazing!</p>
          <button onClick={() => { setSeconds(TOTAL); setDone(false); }}
            className="mt-2 px-4 py-1 rounded-full text-xs bg-slate-500 text-white">Go Again</button>
        </div>
      ) : (
        <button onClick={() => setRunning(r => !r)}
          className="px-6 py-2 rounded-full font-semibold text-white transition-all"
          style={{ background: running ? '#c4b5fd' : '#64748b' }}>
          {running ? <><WinEmoji emoji="⏸" size={12} className="inline-block align-middle" /> Pause</> : seconds === TOTAL ? <><WinEmoji emoji="▶" size={12} className="inline-block align-middle" /> Start 1-Hour Detox</> : <><WinEmoji emoji="▶" size={12} className="inline-block align-middle" /> Resume</>}
        </button>
      )}
      <p className="text-xs text-slate-500 text-center">Put your phone face-down. Draw, cook, stretch, or just breathe.</p>
    </div>
  );
}

// ---- SELF COMPASSION ----
function SelfCompassion() {
  const phrases = [
    "This is really hard right now.",
    "I'm not alone — others feel this way too.",
    "May I be kind to myself.",
    "May I give myself the compassion I need.",
    "I am enough, exactly as I am.",
  ];
  const [step, setStep] = useState(0);

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <motion.div className="text-5xl"><WinEmoji emoji="💗" size={48} className="inline-block align-middle" /></motion.div>
      <div className="w-full">
        <div className="w-full bg-slate-100 rounded-full h-1.5 mb-4">
          <div className="h-1.5 rounded-full bg-pink-400 transition-all duration-500"
            style={{ width: `${((step + 1) / phrases.length) * 100}%` }} />
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="bg-pink-50 rounded-2xl p-5 text-center border border-pink-200">
            <p className="text-lg font-medium text-slate-700 italic">"{phrases[step]}"</p>
            <p className="text-xs text-slate-500 mt-2">Say this out loud, slowly</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex gap-2">
        {step > 0 && (
          <button onClick={() => setStep(s => s - 1)}
            className="px-4 py-1 rounded-full text-xs bg-slate-200 text-slate-600">← Back</button>
        )}
        {step < phrases.length - 1 ? (
          <button onClick={() => setStep(s => s + 1)}
            className="px-5 py-1 rounded-full text-xs font-semibold text-white bg-pink-400">Next →</button>
        ) : (
          <button onClick={() => setStep(0)}
            className="px-5 py-1 rounded-full text-xs font-semibold text-white bg-emerald-500">Start Over ✓</button>
        )}
      </div>
    </div>
  );
}

// ---- GRATITUDE JOURNALING ----
function GratitudeJournal() {
  const [items, setItems] = useState(['', '', '']);
  const [submitted, setSubmitted] = useState(false);

  const update = (i, val) => setItems(prev => prev.map((v, idx) => idx === i ? val : v));

  if (submitted) return (
    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-3 py-6 text-center">
      <div className="text-5xl"><WinEmoji emoji="🌟" size={48} className="inline-block align-middle" /></div>
      <h3 className="font-bold text-emerald-600 text-lg">Beautiful! Keep this with you.</h3>
      <div className="bg-amber-50 rounded-xl p-4 w-full border border-amber-200">
        {items.filter(Boolean).map((item, i) => (
          <p key={i} className="text-sm text-slate-700 mb-1 inline-flex items-center gap-1"><WinEmoji emoji="✨" size={12} className="inline-block align-middle" /> {item}</p>
        ))}
      </div>
      <button onClick={() => { setItems(['', '', '']); setSubmitted(false); }}
        className="px-4 py-1 rounded-full text-xs bg-amber-400 text-white">Write More</button>
    </motion.div>
  );

  return (
    <div className="flex flex-col gap-3 py-4">
      <p className="text-sm text-center text-slate-600">Write 3 things you're grateful for today:</p>
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <WinEmoji emoji={['⭐','🌸','💛'][i]} size={16} className="inline-block align-middle flex-shrink-0" />
          <input value={item} onChange={e => update(i, e.target.value)}
            placeholder={`Something good — ${['big or small', 'that made you smile', 'you\'re proud of'][i]}`}
            className="flex-1 p-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-amber-400 bg-amber-50" />
        </div>
      ))}
      <button onClick={() => setSubmitted(true)}
        disabled={items.filter(Boolean).length === 0}
        className="mt-2 py-2 rounded-xl font-semibold text-white bg-gradient-to-r from-amber-400 to-orange-400 disabled:opacity-40">
        <span className="inline-flex items-center gap-1">Save My Gratitude <WinEmoji emoji="🌟" size={14} className="inline-block align-middle" /></span>
      </button>
    </div>
  );
}

// ---- AFFIRMATIONS ----
function Affirmations() {
  const list = [
    "I am capable of handling this.",
    "I am enough, exactly as I am.",
    "I can do hard things.",
    "My feelings are valid.",
    "I am resilient and strong.",
    "It's okay to take things one step at a time.",
    "I deserve rest and kindness.",
    "I am growing every single day.",
  ];
  const [idx, setIdx] = useState(0);
  const [mirrored, setMirrored] = useState(false);

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {mirrored ? (
        <div className="w-full text-center p-6 bg-gradient-to-br from-pink-50 to-rose-100 rounded-2xl border border-pink-200">
          <div className="text-4xl mb-3"><WinEmoji emoji="🪞" size={36} className="inline-block align-middle" /></div>
          <p className="text-lg font-bold text-slate-700 mb-4">Look at yourself and say out loud:</p>
          <p className="text-2xl font-bold text-pink-600 italic">"{list[idx]}"</p>
          <p className="text-xs text-slate-500 mt-4">Repeat 3 times, slowly and with feeling</p>
          <button onClick={() => setMirrored(false)} className="mt-4 px-4 py-1 rounded-full text-xs bg-pink-400 text-white">Done</button>
        </div>
      ) : (
        <>
          <AnimatePresence mode="wait">
            <motion.div key={idx}
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="text-center p-6 bg-gradient-to-br from-pink-50 to-rose-100 rounded-2xl border border-pink-200 w-full">
              <p className="text-xl font-bold text-pink-600 italic">"{list[idx]}"</p>
            </motion.div>
          </AnimatePresence>
          <div className="flex gap-3">
            <button onClick={() => setIdx(i => (i - 1 + list.length) % list.length)}
              className="px-3 py-1 rounded-full text-xs bg-slate-200 text-slate-600">← Prev</button>
            <button onClick={() => setMirrored(true)}
              className="px-4 py-1 rounded-full text-xs font-semibold bg-pink-400 text-white inline-flex items-center gap-1"><WinEmoji emoji="🪞" size={12} className="inline-block align-middle" /> Mirror Mode</button>
            <button onClick={() => setIdx(i => (i + 1) % list.length)}
              className="px-3 py-1 rounded-full text-xs bg-slate-200 text-slate-600">Next →</button>
          </div>
          <div className="flex gap-1">
            {list.map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full transition-all"
                style={{ background: i === idx ? '#f472b6' : '#e2e8f0' }} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---- MASTER EXPORT ----
const animationMap = {
  'box-breathing': BoxBreathing,
  '4-7-8-breathing': Breathing478,
  'bhf-breathing': () => <SimpleBreath inCount={4} outCount={6} label="Feel your belly rise as you breathe in" />,
  '5-4-3-2-1-grounding': Grounding54321,
  'progressive-relaxation': ProgressiveMuscle,
  'movement-boost': MovementTimer,
  'get-outside': MovementTimer,
  'meditation-mindfulness': MeditationFocus,
  'safe-place-imagery': SafePlace,
  'self-compassion-break': SelfCompassion,
  'gratitude-journaling': GratitudeJournal,
  'positive-affirmations': Affirmations,
  'digital-detox': TechDetoxTimer,
};

export default function CopingAnimation({ toolId }) {
  const Anim = animationMap[toolId];
  if (!Anim) return null;
  return (
    <div className="bg-white/80 rounded-2xl p-4 border border-slate-100 shadow-inner my-3">
      <Anim />
    </div>
  );
}