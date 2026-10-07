import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';
import webpush from 'npm:web-push@3.6.7';
import { validatePushSubscription } from '../../shared/pushEndpointGuard.ts';

// Sends a real server-driven Web Push to the calling user's device so they can
// verify the full push pipeline (subscription -> VAPID -> push service -> SW
// notification). Accepts the subscription object in the body to avoid a
// read-after-write race with the profile save; falls back to the stored
// push_subscription if none is passed.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const publicKey = secrets.get('VAPID_PUBLIC_KEY');
    const privateKey = secrets.get('VAPID_PRIVATE_KEY');
    if (!publicKey || !privateKey) return Response.json({ error: 'Push not configured' }, { status: 503 });
    webpush.setVapidDetails('https://mimynd.base44.app', publicKey, privateKey);

    let body = {};
    try { body = await req.json(); } catch { /* no body */ }

    // Always prefer the subscription stored on the caller's own profile. A
    // client-supplied one is only a fallback for the moment right after push is
    // switched on, before that profile save has landed — so the device pushed to
    // is the caller's own, not one they merely handed in.
    const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
    const profile = profiles && profiles[0];
    let stored: any = null;
    if (profile && profile.push_subscription) {
      try { stored = JSON.parse(profile.push_subscription); } catch { stored = null; }
    }
    const sub = stored || body.subscription;
    if (!sub) {
      return Response.json({ error: 'No push subscription. Enable push in Wellness Reminders first.' }, { status: 400 });
    }
    const endpointError = validatePushSubscription(sub);
    if (endpointError) return Response.json({ error: endpointError }, { status: 400 });

    const name = String(profile?.username || '').slice(0, 40) || 'there';
    const payload = JSON.stringify({
      title: '\uD83D\uDC26 MiMynd — Push test',
      body: `Hey ${name}! Server push is working \uD83D\uDD14`,
    });
    try {
      await webpush.sendNotification(sub, payload);
    } catch (err) {
      const status = err && err.statusCode;
      return Response.json({ error: `Push failed (${status || 'error'}). Try re-enabling push.` }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}