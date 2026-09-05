import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';

// Returns the VAPID public key to the browser so it can create a Web Push
// subscription via pushManager.subscribe({ applicationServerKey }). Any signed-in
// user may call this — the public key is safe to expose.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const publicKey = secrets.get('VAPID_PUBLIC_KEY');
    if (!publicKey) return Response.json({ error: 'Push not configured' }, { status: 503 });
    return Response.json({ publicKey });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}