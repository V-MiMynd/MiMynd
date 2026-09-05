import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import webpush from 'npm:web-push@3.6.7';

// One-time admin utility: generates a VAPID key pair for Web Push.
// Run this once (e.g. from the dashboard "Test" tab while signed in as admin),
// then copy publicKey -> VAPID_PUBLIC_KEY and privateKey -> VAPID_PRIVATE_KEY
// into the app's secrets (Settings -> environment variables).
// These keys are stable — keep the private key secret and don't regenerate.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const keys = webpush.generateVAPIDKeys();
    return Response.json({
      publicKey: keys.publicKey,
      privateKey: keys.privateKey,
      subject: 'https://mimynd.base44.app',
      instructions: 'Set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY as app secrets using these values.',
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}