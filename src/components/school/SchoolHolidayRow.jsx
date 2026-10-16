import { motion } from 'framer-motion';
import { Trash2, CalendarDays } from 'lucide-react';
import { SCHOOL_WEEK_MODES } from '@/lib/schoolWeek';
import { addDays, daysUntil, holidayStatus, isDayBeforeMode, presetForMode } from '@/lib/schoolSchedule';

function formatDay(dateStr, withWeekday = false) {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(
    undefined,
    withWeekday ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' },
  );
}

function statusText(holiday, today) {
  const state = holidayStatus(holiday, today);
  if (state === 'active') return `On now — last day is ${formatDay(holiday.end_date)}`;
  if (state === 'past') return 'Over';
  const days = daysUntil(holiday.start_date, today);
  if (days === 0) return 'Starts today';
  if (days === 1) return 'Starts tomorrow';
  return `Starts in ${days} days`;
}

export default function SchoolHolidayRow({ holiday, today, onDelete }) {
  const state = holidayStatus(holiday, today);
  const mode = SCHOOL_WEEK_MODES.find((m) => m.id === holiday.mode);
  const preset = presetForMode(holiday.mode);
  const Icon = mode?.icon || CalendarDays;
  const isActive = state === 'active';
  const dayBefore = isDayBeforeMode(holiday.mode);
  // The days the thing itself is on. A test, audition or game keeps the day
  // before, so its own days sit one day later than the days on the record.
  const eventStart = dayBefore ? addDays(holiday.start_date, 1) : holiday.start_date;
  const eventEnd = dayBefore ? addDays(holiday.end_date, 1) : holiday.end_date;
  const oneDay = eventStart === eventEnd;

  const when = dayBefore
    ? `${preset?.label || 'It'} on ${formatDay(eventStart, true)}${oneDay ? '' : ` – ${formatDay(eventEnd, true)}`}`
    : oneDay
      ? formatDay(eventStart)
      : `${formatDay(eventStart)} – ${formatDay(eventEnd)}`;

  const modeLine = dayBefore
    ? holiday.start_date === holiday.end_date
      ? `School Mode on ${formatDay(holiday.start_date, true)} — the day before`
      : `School Mode on ${formatDay(holiday.start_date, true)} through ${formatDay(holiday.end_date, true)}`
    : `School Mode: ${mode?.label || 'On Break'}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border p-4 flex items-start gap-3 ${
        isActive ? 'border-primary/40 bg-primary/10' : 'border-border bg-card'
      }`}
    >
      <Icon className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm text-foreground">{holiday.title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{when}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">{modeLine}</p>
        <p className={`text-xs font-semibold mt-1 ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
          {statusText(holiday, today)}
        </p>
        {holiday.note && <p className="text-xs text-foreground/70 mt-1.5">{holiday.note}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDelete(holiday)}
        aria-label={`Remove ${holiday.title}`}
        className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-600/10 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </motion.div>
  );
}