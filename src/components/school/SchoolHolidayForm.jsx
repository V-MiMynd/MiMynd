import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SCHOOL_WEEK_MODES } from '@/lib/schoolWeek';
import { todayKey } from '@/lib/schoolSchedule';

const FIELD =
  'w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring';
const LABEL = 'text-xs font-semibold text-foreground';

export default function SchoolHolidayForm({ onSave, onCancel, saving }) {
  const [title, setTitle] = useState('');
  const [start, setStart] = useState(todayKey());
  const [end, setEnd] = useState(todayKey());
  const [mode, setMode] = useState('on_break');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (!title.trim()) {
      setError('Give the break a name.');
      return;
    }
    if (!start || !end) {
      setError('Pick the first and last day.');
      return;
    }
    if (end < start) {
      setError('The last day has to be on or after the first day.');
      return;
    }
    setError('');
    onSave({ title: title.trim(), start_date: start, end_date: end, mode, note: note.trim() });
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
      <p className="font-bold text-sm text-foreground">Add time off</p>

      <div>
        <label className={LABEL} htmlFor="holiday-title">What's it called?</label>
        <input
          id="holiday-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Fall Break"
          className={`${FIELD} mt-1`}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL} htmlFor="holiday-start">First day off</label>
          <input
            id="holiday-start"
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className={`${FIELD} mt-1`}
          />
        </div>
        <div>
          <label className={LABEL} htmlFor="holiday-end">Last day off</label>
          <input
            id="holiday-end"
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className={`${FIELD} mt-1`}
          />
        </div>
      </div>

      <div>
        <label className={LABEL} htmlFor="holiday-mode">School Mode for those days</label>
        <select
          id="holiday-mode"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className={`${FIELD} mt-1`}
        >
          {SCHOOL_WEEK_MODES.map((m) => (
            <option key={m.id} value={m.id}>{m.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={LABEL} htmlFor="holiday-note">Reminder for yourself <span className="font-medium text-muted-foreground">optional</span></label>
        <input
          id="holiday-note"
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
          {saving ? 'Saving…' : 'Save break'}
        </Button>
        <Button variant="outline" onClick={onCancel} className="rounded-xl">Cancel</Button>
      </div>
    </div>
  );
}