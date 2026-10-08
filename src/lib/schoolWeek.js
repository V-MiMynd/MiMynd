import {
  FileText, GraduationCap, AlertTriangle, ClipboardList, Palmtree, Sun, Trophy, Drama,
} from 'lucide-react';

// The kinds of school week a user can be having. The chosen one decides which
// tools the app puts in front of them, and its icon stands in for the school
// tools wherever they appear — the bottom bar, the home card, the contact card.
export const SCHOOL_WEEK_MODES = [
  { id: 'finals',        label: 'Finals Week',   icon: FileText,      gradient: 'from-rose-500 to-pink-600' },
  { id: 'ap_season',     label: 'AP Season',     icon: GraduationCap, gradient: 'from-violet-500 to-purple-600' },
  { id: 'test_tomorrow', label: 'Test Tomorrow', icon: AlertTriangle, gradient: 'from-sky-500 to-blue-500' },
  { id: 'project_week',  label: 'Big Project',   icon: ClipboardList, gradient: 'from-amber-500 to-orange-500' },
  { id: 'on_break',      label: 'On Break',      icon: Palmtree,      gradient: 'from-teal-500 to-emerald-500' },
  { id: 'game_tomorrow', label: 'Big Game Day Tomorrow', icon: Trophy, gradient: 'from-orange-500 to-red-500' },
  { id: 'audition_tomorrow', label: 'Audition Tomorrow', icon: Drama,  gradient: 'from-fuchsia-500 to-pink-600' },
  { id: 'normal',        label: 'Regular Week',  icon: Sun,           gradient: 'from-emerald-500 to-teal-500' },
];

export const SCHOOL_WEEK_STORAGE_KEY = 'school_event_mode';

// How often the app asks a user to look at their school calendar again: the Home
// card appears, and the monthly reminder goes out, once this many days have passed
// since they last checked. Kept in step with NUDGE_GAP_DAYS in
// base44/functions/sendSchoolCheckReminders.
export const SCHOOL_CHECK_NUDGE_DAYS = 28;

// The week the user is having, or null before they have picked one.
export function getActiveSchoolWeek() {
  if (typeof window === 'undefined') return null;
  const id = window.localStorage.getItem(SCHOOL_WEEK_STORAGE_KEY);
  return SCHOOL_WEEK_MODES.find((m) => m.id === id) || null;
}

// Picking a week announces it, so every screen showing the week changes at the
// same moment rather than waiting for its own reload.
const SCHOOL_WEEK_EVENT = 'mimynd:school-week';

export function setActiveSchoolWeek(id) {
  if (typeof window === 'undefined') return;
  if (id) window.localStorage.setItem(SCHOOL_WEEK_STORAGE_KEY, id);
  else window.localStorage.removeItem(SCHOOL_WEEK_STORAGE_KEY);
  window.dispatchEvent(new Event(SCHOOL_WEEK_EVENT));
}

// Returns the unsubscribe function, ready to hand back from a useEffect.
export function subscribeToSchoolWeek(onChange) {
  const sync = () => onChange(getActiveSchoolWeek());
  window.addEventListener(SCHOOL_WEEK_EVENT, sync);
  return () => window.removeEventListener(SCHOOL_WEEK_EVENT, sync);
}