import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Pause, RotateCcw, ClipboardList, Clock, Moon, Timer as TimerIcon, Check, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import confetti from 'canvas-confetti';
import useAwardLeaves from '@/hooks/useAwardLeaves';

function todayStr() {
  const d = new Date();
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d - tz).toISOString().split('T')[0];
}

function fmt(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// ─── Weekly Brain Dump → Journal ──────────────────────────────────────────────
function BrainDumpModal({ onClose }) {
  const [date, setDate] = useState(todayStr());
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const { awardLeaves } = useAwardLeaves();

  const save = useMutation({
    mutationFn: async () => {
      const content = `${date}\n\n${text.trim()}`;
      await base44.entities.JournalEntry.create({
        title: 'Brain Dump',
        content,
        tags: ['brain-dump', 'school'],
      });
    },
    onSuccess: () => {
      setSaved(true);
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.6 }, colors: ['#a78bfa', '#34d399', '#fbbf24'] });
      awardLeaves(5);
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/60 z-[80] flex items-end sm:items-center justify-center"
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', bounce: 0.15 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-card rounded-t-3xl sm:rounded-3xl shadow-2xl pb-6"
        style={{ maxHeight: '88vh', overflowY: 'auto' }}
      >
        <div className="bg-primary p-5 rounded-t-3xl sticky top-0 z-10 flex items-center justify-between">
          <div>
            <h2 className="text-primary-foreground font-bold text-lg">Weekly Brain Dump</h2>
            <p className="text-primary-foreground/70 text-xs">Saves to your journal as "Brain Dump"</p>
          </div>
          <button onClick={onClose} className="text-primary-foreground/70 hover:text-primary-foreground"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-4">
          {saved ? (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-full bg-primary/15 mx-auto flex items-center justify-center mb-3">
                <Check className="w-7 h-7 text-primary" />
              </div>
              <p className="font-bold text-foreground">Saved to your journal!</p>
              <p className="text-muted-foreground text-xs mt-1">Find it under My Feelings → Journal.</p>
              <Button onClick={onClose} className="mt-5 rounded-xl">Done</Button>
            </div>
          ) : (
            <>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 w-full border border-input bg-background rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Brain dump</label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={8}
                  autoFocus
                  placeholder="Dump everything on your mind — tasks, worries, ideas. No structure needed."
                  className="mt-1 w-full border border-input bg-background rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
                />
              </div>
              <Button
                onClick={() => save.mutate()}
                disabled={save.isPending || !text.trim()}
                className="w-full rounded-xl font-bold"
              >
                {save.isPending ? 'Saving…' : 'Save to Journal'}
              </Button>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Time Blocking Timer ───────────────────────────────────────────────────────
function TimerModal({ onClose }) {
  const [minutes, setMinutes] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const intervalRef = useRef(null);
  const { awardLeaves } = useAwardLeaves();

  useEffect(() => {
    if (!done) return;
    const today = new Date().toDateString();
    if (localStorage.getItem('school_timer_leaf_date') !== today) {
      localStorage.setItem('school_timer_leaf_date', today);
      awardLeaves(5);
    }
  }, [done]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining((r) => {
          if (r <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setDone(true);
            confetti({ particleCount: 80, spread: 60, origin: { y: 0.5 }, colors: ['#a78bfa', '#34d399', '#fbbf24'] });
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const setDuration = (m) => {
    setMinutes(m);
    setRemaining(m * 60);
    setDone(false);
    setRunning(false);
  };

  const reset = () => {
    setRemaining(minutes * 60);
    setDone(false);
    setRunning(false);
  };

  const presets = [15, 25, 45, 60];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/60 z-[80] flex items-end sm:items-center justify-center"
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', bounce: 0.15 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-card rounded-t-3xl sm:rounded-3xl shadow-2xl pb-6"
        style={{ maxHeight: '88vh', overflowY: 'auto' }}
      >
        <div className="bg-primary p-5 rounded-t-3xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-foreground" />
            <h2 className="text-primary-foreground font-bold text-lg">Time Block</h2>
          </div>
          <button onClick={onClose} className="text-primary-foreground/70 hover:text-primary-foreground"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 text-center">
          {done && (
            <p className="text-primary font-bold mb-2">⏰ Time's up — take a break!</p>
          )}
          <div className={`text-6xl font-black tabular-nums ${done ? 'text-primary' : 'text-foreground'}`}>{fmt(remaining)}</div>

          <div className="flex justify-center gap-2 mt-4">
            {presets.map((p) => (
              <button
                key={p}
                onClick={() => setDuration(p)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  minutes === p ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                }`}
              >
                {p}m
              </button>
            ))}
          </div>

          <div className="flex gap-2 mt-6">
            <Button
              onClick={() => { setDone(false); setRunning((r) => !r); }}
              disabled={remaining === 0 && !running}
              className="flex-1 rounded-xl font-bold"
            >
              {running ? <><Pause className="w-4 h-4 mr-1" /> Pause</> : <><Play className="w-4 h-4 mr-1" /> Start</>}
            </Button>
            <Button onClick={reset} variant="outline" className="rounded-xl">
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-muted-foreground text-xs mt-4">Assign this block to one subject. Unscheduled time gets wasted.</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Two-Minute Rule Stopwatch ─────────────────────────────────────────────────
function StopwatchModal({ onClose }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);
  const TARGET = 120; // 2 minutes

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const reset = () => { setElapsed(0); setRunning(false); };
  const within = elapsed <= TARGET;
  const reached = elapsed >= TARGET;
  const { awardLeaves } = useAwardLeaves();

  useEffect(() => {
    if (!reached) return;
    const today = new Date().toDateString();
    if (localStorage.getItem('school_stopwatch_leaf_date') !== today) {
      localStorage.setItem('school_stopwatch_leaf_date', today);
      awardLeaves(3);
    }
  }, [reached]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/60 z-[80] flex items-end sm:items-center justify-center"
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', bounce: 0.15 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-card rounded-t-3xl sm:rounded-3xl shadow-2xl pb-6"
        style={{ maxHeight: '88vh', overflowY: 'auto' }}
      >
        <div className="bg-primary p-5 rounded-t-3xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TimerIcon className="w-5 h-5 text-primary-foreground" />
            <h2 className="text-primary-foreground font-bold text-lg">2-Minute Rule</h2>
          </div>
          <button onClick={onClose} className="text-primary-foreground/70 hover:text-primary-foreground"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 text-center">
          <p className="text-muted-foreground text-xs mb-3">If it takes less than 2 minutes, do it now. Start the stopwatch and beat the clock.</p>
          <div className={`text-6xl font-black tabular-nums ${within ? (reached ? 'text-emerald-600' : 'text-foreground') : 'text-destructive'}`}>{fmt(elapsed)}</div>
          <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${within ? 'bg-primary' : 'bg-destructive'}`}
              style={{ width: `${Math.min(100, (elapsed / TARGET) * 100)}%` }}
            />
          </div>
          <p className={`text-xs font-bold mt-2 ${within ? (reached ? 'text-emerald-600' : 'text-muted-foreground') : 'text-destructive'}`}>
            {reached ? (within ? 'Done under 2 min — nice!' : 'Over 2 min — just get it done.') : `Target: ${fmt(TARGET)}`}
          </p>

          <div className="flex gap-2 mt-6">
            <Button onClick={() => setRunning((r) => !r)} className="flex-1 rounded-xl font-bold">
              {running ? <><Pause className="w-4 h-4 mr-1" /> Pause</> : <><Play className="w-4 h-4 mr-1" /> Start</>}
            </Button>
            <Button onClick={reset} variant="outline" className="rounded-xl">
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Deep Work screen dim ──────────────────────────────────────────────────────
function DimOverlay({ onOff }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] bg-black/75 pointer-events-none"
        aria-hidden
        style={{ backdropFilter: 'brightness(0.4)' }}
      />
      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-4 left-1/2 -translate-x-1/2 z-[121] bg-primary text-primary-foreground rounded-full pl-4 pr-2 py-1.5 shadow-xl flex items-center gap-2 text-sm font-bold pointer-events-auto"
      >
        <Moon className="w-4 h-4" /> Deep work mode
        <button onClick={onOff} className="ml-1 bg-primary-foreground/20 hover:bg-primary-foreground/30 rounded-full px-2 py-1 text-xs">Turn off</button>
      </motion.div>
    </>
  );
}

// ─── Main: interactive productivity cards ──────────────────────────────────────
export default function ProductivityTools() {
  const [active, setActive] = useState(null); // 'brain' | 'timer' | 'stopwatch'
  const [dimmed, setDimmed] = useState(false);

  const cards = [
    { key: 'brain', Icon: ClipboardList, title: 'Weekly Brain Dump', desc: 'Write everything on your mind. Saves straight to your journal.', cta: 'Open' },
    { key: 'timer', Icon: Clock, title: 'Time Blocking', desc: 'Set a timer and dedicate this block to one subject.', cta: 'Set timer' },
    { key: 'dim', Icon: Moon, title: 'Deep Work Hours', desc: 'Dim your screen and go fully offline to focus.', cta: dimmed ? 'Turn off' : 'Dim screen' },
    { key: 'stopwatch', Icon: TimerIcon, title: 'Two-Minute Rule', desc: 'Start the stopwatch and knock out quick tasks now.', cta: 'Start' },
  ];

  const handle = (key) => {
    if (key === 'dim') {
      setDimmed((d) => !d);
    } else {
      setActive(key);
    }
  };

  return (
    <>
      <AnimatePresence>
        {active === 'brain' && <BrainDumpModal onClose={() => setActive(null)} />}
        {active === 'timer' && <TimerModal onClose={() => setActive(null)} />}
        {active === 'stopwatch' && <StopwatchModal onClose={() => setActive(null)} />}
      </AnimatePresence>

      <AnimatePresence>
        {dimmed && <DimOverlay onOff={() => setDimmed(false)} />}
      </AnimatePresence>

      <div className="space-y-3">
        {cards.map((c, i) => (
          <motion.button
            key={c.key}
            onClick={() => handle(c.key)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, type: 'spring', stiffness: 320, damping: 22 }}
            whileHover={{ scale: 1.03, y: -3 }}
            whileTap={{ scale: 0.98 }}
            className="group w-full text-left bg-card border border-border rounded-2xl p-4 flex gap-3 items-start hover:border-primary/40 hover:shadow-lg transition-all"
          >
            <motion.div
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.14, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
              className="w-11 h-11 rounded-2xl bg-primary/12 flex items-center justify-center flex-shrink-0"
            >
              <c.Icon className="w-6 h-6 text-primary" />
            </motion.div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="font-bold text-foreground text-sm">{c.title}</p>
                <span className="text-[10px] font-bold text-primary/70 inline-flex items-center gap-0.5">
                  {c.cta}
                  <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </span>
              </div>
              <p className="text-muted-foreground text-xs mt-0.5">{c.desc}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </>
  );
}