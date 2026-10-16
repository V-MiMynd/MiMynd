import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import WinEmoji from '@/components/WinEmoji';
import SchoolPlanCalendar from '@/components/school/SchoolPlanCalendar';
import { base44 } from '@/api/base44Client';
import { isYoungerProfile } from '@/lib/age';

// The school calendar itself, on the dashboard. This used to be the once-a-month
// question "has your school week changed?", which only asked the user to go and
// look somewhere else. Now the month is right there, with one tap into the
// planner to add a break, a day off or an exam week — and School Mode switches
// over to those dates on its own when they come round.
export default function SchoolCheckCard({ profile }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [district, setDistrict] = useState('');

  const { data: holidays = [] } = useQuery({
    queryKey: ['schoolHolidays'],
    queryFn: async () => {
      const u = await base44.auth.me();
      return base44.entities.SchoolHoliday.filter({ created_by: u.email });
    },
    retry: false,
  });

  const saveDistrict = useMutation({
    mutationFn: (value) => base44.entities.UserProfile.update(profile.id, { school_district: value }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['userProfile'] });
      setEditing(false);
    },
  });

  if (!profile || isYoungerProfile(profile)) return null;

  const districtName = profile.school_district?.trim();
  const showInput = editing || !districtName;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
      <Card className="border border-border bg-card shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-start gap-3 mb-3">
            <WinEmoji emoji="📅" size={26} className="flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground">Your school calendar</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Breaks, days off and exam weeks move things around. Add them to your calendar, and School Mode takes
                care of the rest.
              </p>
            </div>
          </div>

          <SchoolPlanCalendar holidays={holidays} />

          {showInput ? (
            <div className="mt-3">
              <label htmlFor="school-check-district" className="text-xs font-semibold text-foreground">
                Your school district <span className="text-muted-foreground font-medium">optional</span>
              </label>
              <div className="flex gap-2 mt-1.5">
                <input
                  id="school-check-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Seattle Public Schools"
                  className="flex-1 min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <Button
                  size="sm"
                  disabled={!district.trim() || saveDistrict.isPending}
                  onClick={() => saveDistrict.mutate(district.trim())}
                >
                  Save
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                Only used to remind you to check that calendar.
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground mt-3">
              Your school: <span className="font-semibold text-foreground">{districtName}</span>{' '}
              <button
                type="button"
                className="text-primary font-semibold underline underline-offset-2"
                onClick={() => {
                  setDistrict(districtName);
                  setEditing(true);
                }}
              >
                Change
              </button>
            </p>
          )}

          <div className="flex flex-wrap gap-2 mt-3">
            <Link
              to="/SchoolModeHub"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Edit my calendar
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}