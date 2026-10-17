import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { templateText } from '../../shared/emailText.ts';
import {
  CODE_TTL_MS,
  RESEND_COOLDOWN_MS,
  generateCode,
  hashCode,
} from '../../shared/emailVerification.ts';

// Sends the calling user a fresh 2-step sign-in code by email, along with the
// age group and the policy version they just agreed to, so the email itself
// confirms what was accepted. The recipient is always the authenticated user's
// own address and the code is generated server-side — the client cannot choose
// a recipient or a code, so this can't be used as a generic mailer.

const AGE_LABEL: Record<string, string> = {
  'under-13': 'Under 13',
  '13-15': '13-15',
  '16-17': '16-17',
  '18+': '18 and over',
};

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const existing = (
      await base44.asServiceRole.entities.EmailVerificationCode.filter(
        { owner_id: user.id },
        '-created_date',
        1,
      )
    )?.[0];

    // Already passed: nothing to send, the app is already open to them.
    if (existing && existing.verified) {
      return Response.json({ sent: false, verified: true });
    }

    // Rate limit resends so the endpoint can't be used to spam the inbox.
    const now = Date.now();
    if (existing && existing.last_sent_at) {
      const elapsed = now - new Date(existing.last_sent_at).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        return Response.json({
          sent: false,
          cooldownSeconds: Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000),
        });
      }
    }

    const code = generateCode();
    const record = {
      owner_id: user.id,
      owner_email: user.email,
      code_hash: await hashCode(user.id, code),
      expires_at: new Date(now + CODE_TTL_MS).toISOString(),
      last_sent_at: new Date(now).toISOString(),
      attempts: 0,
      verified: false,
    };
    if (existing) {
      await base44.asServiceRole.entities.EmailVerificationCode.update(existing.id, record);
    } else {
      await base44.asServiceRole.entities.EmailVerificationCode.create(record);
    }

    // The policy version and age group they accepted live on their profile; the
    // email echoes them back so the person can see what they agreed to.
    const profile = (
      await base44.asServiceRole.entities.UserProfile.filter(
        { created_by_id: user.id },
        '-created_date',
        1,
      )
    )?.[0];
    const firstName = (profile?.username || user.full_name || 'there').toString();

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      template_name: 'SignInVerification',
      variables: {
        first_name: templateText(firstName),
        code,
        age_group: templateText(AGE_LABEL[profile?.age_range] || 'not set'),
        consent_version: templateText(profile?.consent_version || ''),
      },
      from_name: 'MiMynd',
    });

    return Response.json({ sent: true, cooldownSeconds: Math.ceil(RESEND_COOLDOWN_MS / 1000) });
  } catch (error) {
    console.error('sendEmailVerification failed:', error);
    return Response.json({ error: 'Could not send the code right now. Please try again.' }, { status: 500 });
  }
}