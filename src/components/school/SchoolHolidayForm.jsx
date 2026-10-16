import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PLAN_PRESETS, addDays, isDayBeforeMode, schoolModeLabel, todayKey } from '@/lib/schoolSchedule';

const FIELD =
  'w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring';
const LABEL = 'text-xs font-semibold text-foreground';

function formatDay(dateStr) {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function SchoolHolidayForm({ onSave, onCancel, saving }) {
  const [presetId, setPresetId] = useState('test');
  const [title, setTitle] = useState('');
  const [start, setStart] = useState(todayKey());
  const [end, setEnd] = useState(todayKey());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const preset = PLAN_PRESETS.find((p) => p.id === presetId) || PLAN_PRESETS[0];
  const dayBefore = isDayBeforeMode(preset.mode);
  // The days a plan keeps are the days School Mode is on. A test, audition or
  // game switches the day before, so its days are shifted back by one — which
  // leaves exactly one day lit when only one day is picked.
  const windowStart = dayBefore ? addDays(start, -1) : start;
  const windowEnd = dayBefore ? addDays(end, -1) : end;

  // Moving the first day past the last one takes the last day with it, so a
  // stretch can be picked in either order.
  const pickFirstDay = (value) => {
    setStart(value);
    if (value && value > end) setEnd(value);
  };

  const submit = () => {
    if (!start || !end) {
      setError('Pick the first and last day.');
      return;
    }
    if (end < start) {
      setError('The last day has to be on or after the first day.');
      return;
    }
    setError('');
    onSave({
      title: title.trim() || preset.label,
      start_date: windowStart,
      end_date: windowEnd,
      mode: preset.mode,
      note: note.trim(),
    });
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
      <p className="font-bold text-sm text-foreground">What is coming up?</p>

      <div className="grid grid-cols-2 gap-2">
        {PLAN_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPresetId(p.id)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold text-left transition-all ${
              p.id === preset.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground hover:bg-muted/80'
            }`}
          >
            <span>{p.emoji}</span>
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <div>
        <label className={LABEL} htmlFor="plan-title">
          Name it <span className="font-medium text-muted-foreground">optional</span>
        </label>
        <input
          id="plan-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`e.g. ${preset.example}`}
          className={`${FIELD} mt-1`}
        />
      </div>

      <div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={LABEL} htmlFor="plan-start">{dayBefore ? 'First day it is on' : 'First day'}</label>
            <input
              id="plan-start"
              type="date"
              value={start}
              onChange={(e) => pickFirstDay(e.target.value)}
              className={`${FIELD} mt-1`}
            />
          </div>
          <div>
            <label className={LABEL} htmlFor="plan-end">Last day</label>
            <input
              id="plan-end"
              type="date"
              value={end}
              min={start}
              onChange={(e) => setEnd(e.target.value)}
              className={`${FIELD} mt-1`}
            />
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground mt-1.5">One day only? Leave both on the same day.</p>
      </div>

      <div className="rounded-xl bg-primary/5 border border-primary/15 px-3 py-2.5">
        <p className="text-xs text-foreground/80">
          {dayBefore ? (
            windowStart === windowEnd ? (
              <>
                School Mode switches to <strong>{schoolModeLabel(preset.mode)}</strong> on {formatDay(windowStart)} — the
                day before.
              </>
            ) : (
              <>
                School Mode switches to <strong>{schoolModeLabel(preset.mode)}</strong> on {formatDay(windowStart)} and
                stays on through {formatDay(windowEnd)}.
              </>
            )
          ) : (
            <>
              School Mode stays on <strong>{schoolModeLabel(preset.mode)}</strong> from {formatDay(windowStart)} to{' '}
              {formatDay(windowEnd)}.
            </>
          )}
        </p>
      </div>

      <div>
        <label className={LABEL} htmlFor="plan-note">
          Reminder for yourself <span className="font-medium text-muted-foreground">optional</span>
        </label>
        <input
          id="plan-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Pack for the trip"
          maxLength={300}
          className={`${FIELD} mt-1`}
        />
      </div>

      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

      <div className="flex gap-2">
        <Button onClick={submit} disabled={saving} className="flex-1 rounded-xl font-bold">
          {saving ? 'Saving…' : 'Save'}
        </Button>
        <Button variant="outline" onClick={onCancel} className="rounded-xl">Cancel</Button>
      </div>
    </div>
  );
}