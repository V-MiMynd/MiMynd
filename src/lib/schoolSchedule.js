import { SCHOOL_WEEK_MODES } from '@/lib/schoolWeek';

// What the user has coming up — a test, an audition, a break, finals — and the
// rules that turn it into School Mode changes. The dates live on the server so
// they survive a new phone or a cleared browser; School Mode switches itself
// when something comes round, then hands the week back to what the user had.

const AUTO_KEY = 'school_mode_auto';

// Local calendar day as yyyy-mm-dd (never UTC — "today" must match the user's
// own day, not the server's).
export function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(dateStr, days) {
  const d = parseDay(dateStr);
  if (!d) return dateStr;
  d.setDate(d.getDate() + days);
  return todayKey(d);
}

export function schoolModeLabel(mode) {
  return SCHOOL_WEEK_MODES.find((m) => m.id === mode)?.label || 'On Break';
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

// What can be planned, and the School Mode each one asks for.
export const PLAN_PRESETS = [
  { id: 'test', label: 'Test', emoji: '📝', mode: 'test_tomorrow', example: 'Biology test' },
  { id: 'audition', label: 'Audition', emoji: '🎭', mode: 'audition_tomorrow', example: 'Fall play audition' },
  { id: 'game', label: 'Big Game', emoji: '🏆', mode: 'game_tomorrow', example: 'Friday night game' },
  { id: 'project', label: 'Big Project', emoji: '📋', mode: 'project_week', example: 'History paper' },
  { id: 'finals', label: 'Finals', emoji: '📄', mode: 'finals', example: 'Finals week' },
  { id: 'ap', label: 'AP Season', emoji: '🎓', mode: 'ap_season', example: 'AP exams' },
  { id: 'break', label: 'Break', emoji: '🏖️', mode: 'on_break', example: 'Thanksgiving break' },
];

// The night-before tools: a test, an audition or a game only needs the app to
// change the day before it happens, not on the day itself.
const DAY_BEFORE_MODES = ['test_tomorrow', 'audition_tomorrow', 'game_tomorrow'];

export function isDayBeforeMode(mode) {
  return DAY_BEFORE_MODES.includes(mode);
}

export function presetForMode(mode) {
  return PLAN_PRESETS.find((p) => p.mode === mode) || null;
}

// The dates a plan paints on the calendar. A test, audition or game shows the
// day it happens as well as the day before, because that is when the app swaps.
export function calendarSpan(holiday) {
  if (!holiday?.start_date || !holiday?.end_date) return { from: null, to: null };
  return {
    from: holiday.start_date,
    to: isDayBeforeMode(holiday.mode) ? addDays(holiday.end_date, 1) : holiday.end_date,
  };
}