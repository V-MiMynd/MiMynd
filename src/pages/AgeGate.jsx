import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import WinEmoji from '@/components/WinEmoji';
import { CONSENT_VERSION } from '@/lib/consentVersion';

const AGE_OPTIONS = [
  { value: '13-15', label: '13–15' },
  { value: '16-17', label: '16–17' },
  { value: '18+', label: '18+' },
];

export default function AgeGate() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [ageRange, setAgeRange] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState(null);

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });

  const confirm = useMutation({
    mutationFn: async () => {
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const consentPatch = {
        age_confirmed: true,
        age_range: ageRange,
        consent_version: CONSENT_VERSION,
        consent_date: new Date().toISOString(),
      };
      if (profiles.length > 0) {
        return base44.entities.UserProfile.update(profiles[0].id, consentPatch);
      }
      return base44.entities.UserProfile.create({
        username: `USER_${String(Math.floor(Math.random() * 90000) + 10000)}`,
        ...consentPatch,
        notification_consent: false,
      });
    },
    onSuccess: (profile) => {
      // Update the shared ['userProfile'] cache synchronously so App.jsx's
      // age-confirmed gate flips open before we navigate (avoids a bounce back
      // to the gate while the refetch is still in flight).
      qc.setQueryData(['userProfile'], profile);
      navigate('/');
    },
    onError: (e) => setError(e?.message || 'Something went wrong. Please try again.'),
  });

  const canContinue = ageRange && agreed && user;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <WinEmoji emoji="🐦" size={36} />
          </div>
          <h1 className="text-2xl font-black text-foreground">Welcome to MiMynd</h1>
          <p className="text-muted-foreground text-sm mt-1">A quick check before you fly in.</p>
        </div>

        <Card className="border-0 shadow-lg bg-card">
          <CardContent className="p-6 space-y-6">
            <div>
              <p className="font-bold text-foreground text-sm mb-3">How old are you?</p>
              <div className="grid grid-cols-3 gap-2">
                {AGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setAgeRange(opt.value)}
                    className={`rounded-2xl py-3 text-sm font-bold transition-all ${
                      ageRange === opt.value
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'bg-muted text-muted-foreground hover:bg-muted/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {ageRange === '13-15' && (
                <p className="text-xs text-muted-foreground mt-2">
                  If you're under 16, please ask a parent or guardian to review these terms with you. Choosing your age range and agreeing here confirms you meet the minimum age of 13 — it is not a substitute for parental consent where the law requires it.
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                MiMynd is not for anyone under 13. If you're under 13, please don't continue.
              </p>
            </div>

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

            {error && <p className="text-xs text-destructive">{error}</p>}

            <Button
              className="w-full"
              disabled={!canContinue || confirm.isPending}
              onClick={() => confirm.mutate()}
            >
              {confirm.isPending ? 'Saving…' : 'Continue'}
            </Button>

            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              MiMynd is a self-help and peer-support tool. It isn't a substitute for therapy, medical care, or professional crisis response.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}