import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ensurePushSubscription } from '@/lib/pushSubscription';

// Runs quietly on every app open. If the user asked for push reminders, make
// sure the device they are on really has a live subscription stored on their
// profile, and re-create it when it went missing — otherwise a subscription
// that iOS or the browser discarded leaves the reminders silent until the user
// happens to open their settings and press Save again.
export default function PushSubscriptionSync() {
  const queryClient = useQueryClient();
  const running = useRef(false);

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

  useEffect(() => {
    const wantsPush = profile?.notification_consent
      && (profile?.notification_type === 'push' || profile?.notification_type === 'both');
    if (!wantsPush || running.current) return;
    // Only a tap in the app can grant permission — nothing to repair until then.
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

    running.current = true;
    (async () => {
      try {
        const sub = await ensurePushSubscription({ forceFresh: !profile.push_subscription });
        if (!sub) return;
        const next = JSON.stringify(sub);
        if (next === profile.push_subscription) return;
        await base44.entities.UserProfile.update(profile.id, { push_subscription: next });
        queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      } catch {
        // Non-fatal: the user can still re-enable push from their Profile.
      }
    })();
  }, [profile, queryClient]);

  return null;
}