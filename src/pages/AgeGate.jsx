import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import WinEmoji from '@/components/WinEmoji';
import AgeGateAdultNotice from '@/components/AgeGateAdultNotice';
import AgeGateYoungerNotice from '@/components/AgeGateYoungerNotice';
import { CONSENT_VERSION } from '@/lib/consentVersion';
import { AGE_GROUP_LABEL, MIN_AGE, YOUNGER_BAND, ageGroupFromYear } from '@/lib/age';
import { startingBalances } from '@/lib/biomeCurrency';

// The age gate asks for one number — the year someone was born — and works their
// age group out from it, rather than letting people pick a group outright.
// Nothing private is requested, uploaded or stored: no name, no full date of
// birth, no photo, no ID or documents. The year is asked once and kept, so the
// group stays accurate as the person gets older and can't simply be swapped for
// a different one. It is still their own word — no app can check an age without
// asking for private details — but nothing here invites an easy wrong click, and
// anyone under 13 lands on the younger path instead: inside the app, but only
// the smaller, safer side of it.
export default function AgeGate() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [year, setYear] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState(null);
  const [district, setDistrict] = useState('');

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });
  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const u = await base44.auth.me();
      const found = await base44.entities.UserProfile.filter({ created_by: u.email });
      return found[0] || null;
    },
  });

  const declaredYear = profile?.age_declared_year || null;
  const effectiveYear = declaredYear || (year.length === 4 ? Number(year) : null);
  const derived = effectiveYear ? ageGroupFromYear(effectiveYear) : null;
  const group = derived?.band || null;
  const younger = group === YOUNGER_BAND;
  const badYear = !declaredYear && year.length === 4 && !derived;

  const confirm = useMutation({
    mutationFn: async () => {
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const existing = profiles[0];
      // Keep the year given the first time and re-derive the group from it: a
      // birthday that moves someone into the next group is handled, while a
      // different year can't be used later to claim a different group.
      const keptYear = existing?.age_declared_year || Number(year);
      const patch = {
        age_confirmed: true,
        age_range: ageGroupFromYear(keptYear)?.band || null,
        age_declared_year: keptYear,
        consent_version: CONSENT_VERSION,
        consent_date: new Date().toISOString(),
      };
      // Optional, and only asked once: naming a school is what lets the monthly
      // nudge point at the right calendar. Nothing is checked against it.
      if (district.trim()) patch.school_district = district.trim();
      if (existing) return base44.entities.UserProfile.update(existing.id, patch);
      return base44.entities.UserProfile.create({
        username: `USER_${String(Math.floor(Math.random() * 90000) + 10000)}`,
        ...patch,
        notification_consent: false,
        balances: startingBalances(),
      });
    },
    onSuccess: async (saved) => {
      // Update the shared ['userProfile'] cache synchronously so App.jsx's
      // age-confirmed gate flips open before we navigate (avoids a bounce back
      // to the gate while the refetch is still in flight).
      qc.setQueryData(['userProfile'], saved);
      // Email the 2-step sign-in code to the address they signed in with, then
      // send them to the screen that asks for it. The app stays shut until the
      // code is entered; if the send fails, that screen offers a resend.
      try {
        await base44.functions.invoke('sendEmailVerification', {});
      } catch {
        /* the verify screen has its own resend */
      }
      qc.invalidateQueries({ queryKey: ['emailVerificationStatus'] });
      navigate('/VerifyEmail');
    },
    onError: (e) => setError(e?.message || 'Something went wrong. Please try again.'),
  });

  const canContinue = !!group && agreed && !!user;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <WinEmoji emoji="🐦" size={36} />
          </div>
          <h1 className="text-2xl font-black text-foreground">Welcome to MiMynd</h1>
          <p className="text-muted-foreground text-sm mt-1">One quick check before you fly in.</p>
        </div>

        <Card className="border-0 shadow-lg bg-card">
          <CardContent className="p-6 space-y-6">
            {declaredYear ? (
              <div>
                <p className="font-bold text-foreground text-sm">Your age group</p>
                <p className="text-2xl font-black text-primary mt-1">{AGE_GROUP_LABEL[group] || '—'}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Worked out from the year you gave us ({declaredYear}) on your first visit. We only ask once, and we keep nothing else about your age.
                </p>
              </div>
            ) : (
              <div>
                <p className="font-bold text-foreground text-sm mb-1">What year were you born?</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Just the year — no name, no date of birth, no photo, no ID or documents. We use it only to work out your age group, and it stays inside MiMynd.
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={year}
                  onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="e.g. 2009"
                  aria-label="Year you were born"
                  className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-lg font-bold tracking-[0.3em] text-center focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {derived && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm font-semibold text-primary mt-3">
                    {group && group !== '18+'
                      ? `That makes you about ${derived.age} — your group is ${AGE_GROUP_LABEL[group]}.`
                      : `That makes you about ${derived.age}.`}
                  </motion.p>
                )}
                {badYear && (
                  <p className="text-xs text-destructive mt-3">That doesn't look like a birth year. Try four digits, like 2009.</p>
                )}
                <p className="text-xs text-muted-foreground mt-3">
                  We can't check an ID without asking for private details, so this rests on your honesty. Please use your real year — everything MiMynd offers is shaped by it.
                </p>
              </div>
            )}

            {group === '18+' ? (
              <AgeGateAdultNotice />
            ) : (
              <>
                {younger && <AgeGateYoungerNotice />}

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-1 w-5 h-5 rounded"
                    style={{ accentColor: 'hsl(var(--primary))' }}
                  />
                  <span className="text-sm text-muted-foreground">
                    I've read and agree to the{' '}
                    <Link to="/PrivacyPolicy" className="text-primary font-semibold underline underline-offset-2">
                      Privacy Policy
                    </Link>{' '}
                    and{' '}
                    <Link to="/TermsOfService" className="text-primary font-semibold underline underline-offset-2">
                      Terms of Use
                    </Link>
                    .
                  </span>
                </label>

                {younger ? (
                  <p className="text-xs text-muted-foreground">
                    Because you're under {MIN_AGE}, please go through these with a parent or carer before you continue, and let them know you're using MiMynd.
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    If you're under 18, please ask a parent or guardian to review these terms with you. Choosing your age and agreeing here confirms you meet the minimum age of {MIN_AGE} — it is not a substitute for parental consent where the law requires it.
                  </p>
                )}

                {!younger && !profile?.school_district && (
                  <div>
                    <label htmlFor="school-district" className="font-bold text-foreground text-sm">
                      Which school district are you in?{' '}
                      <span className="text-muted-foreground font-medium">Optional</span>
                    </label>
                    <input
                      id="school-district"
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Seattle Public Schools"
                      className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Skip it if you'd rather not say. It only lets MiMynd remind you now and then to look at your school
                      calendar (breaks, days off, exam weeks) and update School Mode.
                    </p>
                  </div>
                )}

                {error && <p className="text-xs text-destructive">{error}</p>}

                <Button className="w-full" disabled={!canContinue || confirm.isPending} onClick={() => confirm.mutate()}>
                  {confirm.isPending ? 'Saving…' : 'Continue'}
                </Button>
              </>
            )}

            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              MiMynd is a self-help and peer-support tool. It isn't a substitute for therapy, medical care, or professional crisis response.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}