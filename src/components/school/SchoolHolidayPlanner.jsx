import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, Palmtree } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { sortHolidays, todayKey } from '@/lib/schoolSchedule';
import SchoolHolidayForm from '@/components/school/SchoolHolidayForm';
import SchoolPlanCalendar from '@/components/school/SchoolPlanCalendar';
import SchoolHolidayRow from '@/components/school/SchoolHolidayRow';

// Plan time off ahead. School Mode switches itself on the first day and hands
// the week back afterwards, so the right tools are waiting without anyone
// having to remember to change it.
export default function SchoolHolidayPlanner() {
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const today = todayKey();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
  });

  const { data: holidays } = useQuery({
    queryKey: ['schoolHolidays'],
    queryFn: async () => {
      const u = await base44.auth.me();
      return base44.entities.SchoolHoliday.filter({ created_by: u.email });
    },
    enabled: !!user,
  });

  const add = useMutation({
    mutationFn: (values) => base44.entities.SchoolHoliday.create(values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['schoolHolidays'] });
      setAdding(false);
    },
  });

  const remove = useMutation({
    mutationFn: (holiday) => base44.entities.SchoolHoliday.delete(holiday.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schoolHolidays'] }),
  });

  const planned = sortHolidays(holidays || []);

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex gap-3 items-start">
        <Palmtree className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <p className="text-xs text-foreground/80 leading-relaxed">
          Put in what you have coming up — a test, an audition, a break, a project, finals or AP season — and School
          Mode switches to it on its own. Tests, auditions and games flip the day before; everything else stays on for
          the whole stretch, then your week goes back to normal.
        </p>
      </div>

      <SchoolPlanCalendar holidays={planned} />

      {planned.length === 0 && !adding && (
        <div className="rounded-2xl border border-border bg-card p-5 text-center">
          <CalendarPlus className="w-8 h-8 text-primary mx-auto mb-2" />
          <p className="font-bold text-sm text-foreground">Nothing planned yet</p>
          <p className="text-xs text-muted-foreground mt-1">
            Add a test, a break, or anything else coming up and School Mode follows along.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {planned.map((holiday) => (
          <SchoolHolidayRow key={holiday.id} holiday={holiday} today={today} onDelete={(h) => remove.mutate(h)} />
        ))}
      </div>

      <AnimatePresence>
        {adding && (
          <SchoolHolidayForm onSave={(values) => add.mutate(values)} onCancel={() => setAdding(false)} saving={add.isPending} />
        )}
      </AnimatePresence>

      {!adding && (
        <Button onClick={() => setAdding(true)} variant="outline" className="w-full rounded-xl font-bold">
          <CalendarPlus className="w-4 h-4 mr-2" /> Add something coming up
        </Button>
      )}
    </div>
  );
}