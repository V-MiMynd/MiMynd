import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, calendarSpan, sortHolidays, todayKey } from '@/lib/schoolSchedule';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// One colour per kind of week, so a look at the month says what is coming.
// Written out in full because Tailwind only keeps class names it can see.
const MODE_COLORS = {
  finals: { cell: 'bg-rose-200 text-rose-900', dot: 'bg-rose-500', label: 'Finals' },
  ap_season: { cell: 'bg-violet-200 text-violet-900', dot: 'bg-violet-500', label: 'AP Season' },
  test_tomorrow: { cell: 'bg-sky-200 text-sky-900', dot: 'bg-sky-500', label: 'Test' },
  project_week: { cell: 'bg-amber-200 text-amber-900', dot: 'bg-amber-500', label: 'Big Project' },
  on_break: { cell: 'bg-teal-200 text-teal-900', dot: 'bg-teal-500', label: 'Break' },
  game_tomorrow: { cell: 'bg-orange-200 text-orange-900', dot: 'bg-orange-500', label: 'Big Game' },
  audition_tomorrow: { cell: 'bg-fuchsia-200 text-fuchsia-900', dot: 'bg-fuchsia-500', label: 'Audition' },
  normal: { cell: 'bg-emerald-200 text-emerald-900', dot: 'bg-emerald-500', label: 'Regular Week' },
};

// Which plan owns each date. The first plan to claim a day keeps it.
function buildDayMap(holidays) {
  const map = new Map();
  sortHolidays(holidays).forEach((h) => {
    const { from, to } = calendarSpan(h);
    if (!from || !to || to < from) return;
    for (let d = from; d <= to; d = addDays(d, 1)) {
      if (!map.has(d)) map.set(d, h);
    }
  });
  return map;
}

export default function SchoolPlanCalendar({ holidays }) {
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const today = todayKey();
  const dayMap = buildDayMap(holidays || []);

  const first = new Date(cursor.y, cursor.m, 1);
  const lead = first.getDay();
  const total = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const cells = Math.ceil((lead + total) / 7) * 7;
  const monthLabel = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const shift = (delta) => {
    const next = new Date(cursor.y, cursor.m + delta, 1);
    setCursor({ y: next.getFullYear(), m: next.getMonth() });
  };

  const legend = [];
  sortHolidays(holidays || []).forEach((h) => {
    if (!legend.includes(h.mode)) legend.push(h.mode);
  });

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => shift(-1)}
          aria-label="Previous month"
          className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <p className="font-black text-foreground text-sm">{monthLabel}</p>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Next month"
          className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((label, i) => (
          <div key={i} className="text-center text-[10px] font-bold text-muted-foreground uppercase">
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: cells }, (_, i) => {
          const dayNum = i - lead + 1;
          if (dayNum < 1 || dayNum > total) return <div key={i} className="aspect-square rounded-lg" />;

          const key = todayKey(new Date(cursor.y, cursor.m, dayNum));
          const plan = dayMap.get(key);
          const colors = plan ? MODE_COLORS[plan.mode] : null;
          const isToday = key === today;

          return (
            <div
              key={i}
              title={plan ? plan.title : undefined}
              className={`aspect-square rounded-lg flex items-center justify-center text-xs font-bold ${
                colors ? colors.cell : 'bg-background text-muted-foreground border border-border'
              } ${isToday ? 'ring-2 ring-primary' : ''}`}
            >
              {dayNum}
            </div>
          );
        })}
      </div>

      {legend.length > 0 && (
        <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-3 pt-3 border-t border-border">
          {legend.map((mode) => (
            <span key={mode} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
              <span className={`w-2.5 h-2.5 rounded-sm ${MODE_COLORS[mode]?.dot || 'bg-muted-foreground'}`} />
              {MODE_COLORS[mode]?.label || mode}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}