import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Bell, CheckCircle, Loader2, X } from 'lucide-react';
import { requestPushPermission, ensurePushSubscription } from '@/lib/pushSubscription';

// Anyone who has not answered the browser's notification question yet sees this
// once they are inside the app. Browsers only allow the permission ask from a
// tap, so the card explains why and asks with a button rather than popping the
// system dialog on someone who has just signed in. "Not now" is remembered on
// this device so nobody is nagged.
const DISMISS_KEY = 'mimynd-push-prompt-dismissed';

function isIOS() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

function isInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true;
}

export default function NotificationPermissionPrompt() {
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISS_KEY) === 'true');
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [enabled, setEnabled] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const u = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: u.email });
      return profiles[0] || null;
    },
    retry: false,
    staleTime: 30000,
  });

  // Let the page settle (and any age/contact gate pass) before offering this.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 2000);
    return () => clearTimeout(t);
  }, []);

  const hide = () => {
    localStorage.setItem(DISMISS_KEY, 'true');
    setDismissed(true);
  };

  const handleEnable = async () => {
    setBusy(true);
    try {
      const perm = await requestPushPermission();
      if (perm !== 'granted') {
        setBlocked(true);
        return;
      }
      const sub = await ensurePushSubscription({ forceFresh: true });
      if (sub) {
        // Turning push on keeps their email reminder too, so nothing they had
        // already set up is switched off.
        await base44.entities.UserProfile.update(profile.id, {
          push_subscription: JSON.stringify(sub),
          notification_consent: true,
          notification_type: profile.notification_type === 'push'
            ? 'push'
            : 'both',
        });
        queryClient.invalidateQueries({ queryKey: ['userProfile'] });
        setEnabled(true);
        setTimeout(hide, 2600);
      } else {
        setBlocked(true);
      }
    } catch {
      setBlocked(true);
    } finally {
      setBusy(false);
    }
  };

  const supported = typeof Notification !== 'undefined' && 'PushManager' in window;
  const needsInstallHint = isIOS() && !isInstalled();
  const show = ready
    && !dismissed
    && !!profile
    && supported
    && Notification.permission === 'default'
    && !profile.push_subscription;

  if (!show) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}
      className="fixed left-0 right-0 z-40 px-4 pointer-events-none"
      style={{ bottom: 'calc(92px + env(safe-area-inset-bottom))' }}
    >
      <div className="max-w-md md:max-w-lg mx-auto pointer-events-auto rounded-3xl border border-primary/25 bg-card/95 backdrop-blur-xl shadow-2xl p-4">
        {enabled ? (
          <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
            <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
            Reminders are on — we'll nudge you once a day.
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground">Want a daily nudge?</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Allow notifications and MiMynd can remind you to check in once a day.
                </p>
              </div>
              <button
                onClick={hide}
                aria-label="Not now"
                className="p-1 -m-1 rounded-full text-muted-foreground hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {needsInstallHint && (
              <p className="text-xs text-muted-foreground mt-3">
                On iPhone, first tap Share then Add to Home Screen — notifications only reach the app once it's on your home screen.
              </p>
            )}

            {blocked && (
              <p className="text-xs text-destructive mt-3">
                Notifications are blocked in your browser settings. You can allow them there any time.
              </p>
            )}

            <div className="flex gap-2 mt-4">
              <Button
                onClick={handleEnable}
                disabled={busy}
                className="flex-1"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Allow reminders'}
              </Button>
              <Button variant="outline" onClick={hide} disabled={busy}>
                Not now
              </Button>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}