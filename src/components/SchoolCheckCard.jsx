import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import WinEmoji from '@/components/WinEmoji';
import { base44 } from '@/api/base44Client';
import { SCHOOL_CHECK_NUDGE_DAYS } from '@/lib/schoolWeek';
import { isYoungerProfile } from '@/lib/age';

// One nudge a month: schools shuffle their weeks around (a break, a day off, exam
// week) and School Mode should follow, or the app offers the wrong tools. The card
// only appears when it is due and stays away for a month once the user has looked.
// It is also where the district gets asked, for anyone who skipped it at first login.
function daysSince(dateStr) {
  if (!dateStr) return Infinity;
  const t = new Date(`${dateStr}T00:00:00Z`).getTime();
  if (Number.isNaN(t)) return Infinity;
  return (Date.now() - t) / 86400000;
}

export default function SchoolCheckCard({ profile }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [district, setDistrict] = useState('');

  const saveDistrict = useMutation({
    mutationFn: (value) => base44.entities.UserProfile.update(profile.id, { school_district: value }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['userProfile'] });
      setEditing(false);
    },
  });

  const markChecked = useMutation({
    mutationFn: () =>
      base44.entities.UserProfile.update(profile.id, {
        school_check_date: new Date().toISOString().split('T')[0],
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['userProfile'] }),
  });

  if (!profile || isYoungerProfile(profile)) return null;
  if (daysSince(profile.school_check_date) < SCHOOL_CHECK_NUDGE_DAYS) return null;

  const districtName = profile.school_district?.trim();
  const showInput = editing || !districtName;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
      <Card className="border border-border bg-card shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <WinEmoji emoji="📅" size={26} className="flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground">Has your school week changed?</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Breaks, days off and exam weeks move things around. Take a look at your school calendar, then set School
                Mode to match so MiMynd gives you the right tools.
              </p>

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
                <p className="text-xs text-muted-foreground mt-2">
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
                  Update School Mode
                </Link>
                <button
                  type="button"
                  onClick={() => markChecked.mutate()}
                  disabled={markChecked.isPending}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-muted text-muted-foreground text-xs font-semibold hover:bg-muted/80 transition-colors disabled:opacity-60"
                >
                  {markChecked.isPending ? 'Saving…' : 'Nothing changed'}
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}