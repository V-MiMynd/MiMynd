// Planned time off. The dates live on the server so they survive a new phone or
// a cleared browser; School Mode switches itself when a planned break comes
// round, then hands the week back to whatever the user had picked before.

const AUTO_KEY = 'school_mode_auto';

// Local calendar day as yyyy-mm-dd (never UTC — "today" must match the user's
// own day, not the server's).
export function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseDay(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

// Whole days until a date. 21 means three weeks away.
export function daysUntil(dateStr, today = todayKey()) {
  const target = parseDay(dateStr);
  const from = parseDay(today);
  if (!target || !from) return null;
  return Math.round((target - from) / 86400000);
}

export function holidayStatus(holiday, today = todayKey()) {
  if (!holiday?.start_date || !holiday?.end_date) return 'past';
  if (today > holiday.end_date) return 'past';
  if (today < holiday.start_date) return 'upcoming';
  return 'active';
}

export function sortHolidays(holidays = []) {
  return [...holidays].sort((a, b) => (a.start_date || '').localeCompare(b.start_date || ''));
}

// The planned break today falls inside. If two overlap, the one that started
// most recently wins.
export function findActiveHoliday(holidays = [], today = todayKey()) {
  const running = sortHolidays(holidays).filter((h) => holidayStatus(h, today) === 'active');
  return running.length ? running[running.length - 1] : null;
}

// Which planned break switched School Mode, and the week to give back once it is
// over. Kept on the device: it describes this browser's state, not the user.
export function readAutoState() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = JSON.parse(window.localStorage.getItem(AUTO_KEY) || 'null');
    return raw && typeof raw === 'object' ? raw : null;
  } catch {
    return null;
  }
}

export function writeAutoState(state) {
  if (typeof window === 'undefined') return;
  if (state) window.localStorage.setItem(AUTO_KEY, JSON.stringify(state));
  else window.localStorage.removeItem(AUTO_KEY);
}