import { useState, useEffect, useRef } from 'react';

// Rotates through the companion's lines, but caps how many times a given line
// repeats in a single day (default 2). Counts persist across remounts via
// localStorage keyed by date, so a line won't come back twice after you leave
// and return to the page. When every line has hit the cap, the counts reset so
// the companion always has something to say.
const KEY = 'companion_shown_counts';
const MAX_PER_DAY = 2;

const todayStr = () => new Date().toDateString();

export default function useDailyCompanionLine(lines, enabled, intervalMs = 7000) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const idxRef = useRef(0);
  const countsRef = useRef({});
  const linesRef = useRef(lines);
  linesRef.current = lines;

  // Load today's counts once on mount.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      countsRef.current = saved.date === todayStr() ? (saved.counts || {}) : {};
    } catch { countsRef.current = {}; }
  }, []);

  useEffect(() => {
    if (!enabled || !lines.length) return;

    const persist = () =>
      localStorage.setItem(KEY, JSON.stringify({ date: todayStr(), counts: countsRef.current }));

    const pickInitial = () => {
      for (let i = 0; i < lines.length; i++) {
        if ((countsRef.current[lines[i]] || 0) < MAX_PER_DAY) return i;
      }
      return -1;
    };

    let start = pickInitial();
    if (start === -1) { countsRef.current = {}; start = 0; }
    idxRef.current = start;
    setCurrentIdx(start);
    const txt = lines[start];
    countsRef.current = { ...countsRef.current, [txt]: (countsRef.current[txt] || 0) + 1 };
    persist();

    const advance = () => {
      const arr = linesRef.current;
      if (!arr.length) return;
      let next = -1;
      for (let step = 1; step <= arr.length; step++) {
        const cand = (idxRef.current + step) % arr.length;
        if ((countsRef.current[arr[cand]] || 0) < MAX_PER_DAY) { next = cand; break; }
      }
      if (next === -1) { countsRef.current = {}; next = (idxRef.current + 1) % arr.length; }
      idxRef.current = next;
      setCurrentIdx(next);
      const t = arr[next];
      countsRef.current = { ...countsRef.current, [t]: (countsRef.current[t] || 0) + 1 };
      persist();
    };

    const id = setInterval(advance, intervalMs);
    return () => clearInterval(id);
  }, [enabled, lines.length, intervalMs]);

  return lines[currentIdx] || '';
}