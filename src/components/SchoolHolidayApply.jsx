import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { getActiveSchoolWeek, setActiveSchoolWeek } from '@/lib/schoolWeek';
import { findActiveHoliday, readAutoState, writeAutoState, todayKey } from '@/lib/schoolSchedule';

// Runs on every screen. When a planned break comes round, School Mode switches
// to it on its own; when the break ends, the week the user had before comes
// back. Changing the mode by hand during a break is left alone.
export default function SchoolHolidayApply() {
  const { data: holidays } = useQuery({
    queryKey: ['schoolHolidays'],
    queryFn: async () => {
      const u = await base44.auth.me();
      return base44.entities.SchoolHoliday.filter({ created_by: u.email });
    },
    retry: false,
    staleTime: 60000,
  });

  const active = holidays ? findActiveHoliday(holidays, todayKey()) : null;
  const activeId = active?.id || null;
  const activeMode = active?.mode || null;

  useEffect(() => {
    if (!holidays) return;
    const applied = readAutoState();
    if (activeId) {
      if (applied?.holidayId !== activeId) {
        writeAutoState({ holidayId: activeId, previousMode: getActiveSchoolWeek()?.id || null });
        setActiveSchoolWeek(activeMode || 'on_break');
      }
    } else if (applied) {
      writeAutoState(null);
      setActiveSchoolWeek(applied.previousMode || null);
    }
  }, [holidays, activeId, activeMode]);

  return null;
}