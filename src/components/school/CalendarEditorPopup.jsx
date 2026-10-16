import { Pencil } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import SchoolHolidayPlanner from '@/components/school/SchoolHolidayPlanner';

// One tap from the calendar card opens the editor itself, instead of sending the
// student off to another page and losing what they were doing. The planner shares
// the 'schoolHolidays' query, so the month behind the popup updates as they save.
export default function CalendarEditorPopup() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit my calendar
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Your school calendar</DialogTitle>
          <DialogDescription>
            Add a test, a break, a project, finals or AP season. School Mode switches to those dates on its own.
          </DialogDescription>
        </DialogHeader>
        <SchoolHolidayPlanner />
      </DialogContent>
    </Dialog>
  );
}