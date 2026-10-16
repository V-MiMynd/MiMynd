import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import WinEmoji from '@/components/WinEmoji';

// The sign-in 2-step check. After the age/consent page, a 6-digit code is
// emailed to the address the person signed in with; the app stays shut until
// that code is entered here. The code itself is checked on the server — this
// screen only collects the six digits.
export default function VerifyEmail() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [cooldown, setCooldown] = useState(0);

  const { data: status, isLoading } = useQuery({
    queryKey: ['emailVerificationStatus'],
    queryFn: async () => (await base44.functions.invoke('getEmailVerificationStatus', {})).data,
  });

  // Already verified (or finished in another tab) — nothing to do here.
  useEffect(() => {
    if (status?.verified) navigate('/', { replace: true });
    if (status?.cooldownSeconds) setCooldown(status.cooldownSeconds);
  }, [status, navigate]);

  // Count down the resend cooldown so the button reflects the real wait.
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const resend = useMutation({
    mutationFn: async () => (await base44.functions.invoke('sendEmailVerification', {})).data,
    onSuccess: (data) => {
      setError(null);
      if (data?.cooldownSeconds) setCooldown(data.cooldownSeconds);
      qc.invalidateQueries({ queryKey: ['emailVerificationStatus'] });
    },
    onError: () => setError('We could not send a new code right now. Please try again.'),
  });

  // Landing here without a live code (for example a returning user who has not
  // verified before) should still get one, so send it once automatically.
  const autoSent = useRef(false);
  useEffect(() => {
    if (!status || status.verified || status.pending) return;
    if (autoSent.current || resend.isPending) return;
    autoSent.current = true;
    resend.mutate();
  }, [status, resend.isPending, resend]);

  const verify = useMutation({
    mutationFn: async (value) => (await base44.functions.invoke('verifyEmailCode', { code: value })).data,
    onSuccess: (data) => {
      if (data?.verified) {
        // Flip the shared status before navigating so the app's gate opens
        // straight away instead of bouncing back here.
        qc.setQueryData(['emailVerificationStatus'], { verified: true, pending: false, cooldownSeconds: 0, email: status?.email });
        navigate('/', { replace: true });
        return;
      }
      setError(data?.error || 'That code did not match. Check your email and try again.');
    },
    onError: () => setError('We could not check the code right now. Please try again.'),
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <WinEmoji emoji="📬" size={36} />
          </div>
          <h1 className="text-2xl font-black text-foreground">Check your email</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {status?.email ? `We sent a 6-digit code to ${status.email}.` : 'We sent a 6-digit code to your email.'}
          </p>
        </div>

        <Card className="border-0 shadow-lg bg-card">
          <CardContent className="p-6 space-y-5">
            <div>
              <label htmlFor="code" className="font-bold text-foreground text-sm">
                Enter your code
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(null); }}
                placeholder="000000"
                aria-label="6-digit code"
                className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 text-2xl font-bold tracking-[0.4em] text-center focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <Button
              className="w-full"
              disabled={code.length !== 6 || verify.isPending || isLoading}
              onClick={() => verify.mutate(code)}
            >
              {verify.isPending ? 'Checking…' : 'Verify and continue'}
            </Button>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <div className="text-center">
              <button
                type="button"
                onClick={() => resend.mutate()}
                disabled={cooldown > 0 || resend.isPending}
                className="text-sm font-semibold text-primary underline underline-offset-2 disabled:text-muted-foreground disabled:no-underline"
              >
                {resend.isPending ? 'Sending…' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
              </button>
            </div>

            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              Wrong email, or not you? You can{' '}
              <button
                type="button"
                onClick={() => base44.auth.logout()}
                className="font-semibold text-primary underline underline-offset-2"
              >
                sign out
              </button>{' '}
              and sign in again.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}