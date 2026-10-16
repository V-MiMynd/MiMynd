import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { RESEND_COOLDOWN_MS, maskEmail } from '../../shared/emailVerification.ts';

// The sign-in gate's read side: tells the app whether the calling user has
// passed the email 2-step check. The record is admin-only, so this is the only
// way the client can know — a profile field would be spoofable.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const record = (
      await base44.asServiceRole.entities.EmailVerificationCode.filter(
        { owner_id: user.id },
        '-created_date',
        1,
      )
    )?.[0];

    const verified = !!record?.verified;
    const now = Date.now();
    let cooldownSeconds = 0;
    if (!verified && record?.last_sent_at) {
      const elapsed = now - new Date(record.last_sent_at).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        cooldownSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      }
    }

    return Response.json({
      verified,
      pending: !verified && !!record && new Date(record.expires_at).getTime() > now,
      cooldownSeconds,
      email: maskEmail(user.email),
    });
  } catch (error) {
    console.error('getEmailVerificationStatus failed:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}