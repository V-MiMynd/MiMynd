import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { MAX_ATTEMPTS, hashCode } from '../../shared/emailVerification.ts';

// Checks the 6-digit code the user typed against their own stored code hash.
// Runs strictly for the calling user: the record is looked up by their id, the
// attempts are capped so a code can't be guessed, and a wrong try never reveals
// anything about the correct one.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const code = String(body?.code || '').replace(/\D/g, '').slice(0, 6);
    if (code.length !== 6) {
      return Response.json({ verified: false, error: 'Enter the 6-digit code from your email.' });
    }

    const record = (
      await base44.asServiceRole.entities.EmailVerificationCode.filter(
        { owner_id: user.id },
        '-created_date',
        1,
      )
    )?.[0];

    if (!record) {
      return Response.json({ verified: false, error: 'We could not find a code. Tap resend to get a new one.' });
    }
    if (record.verified) {
      return Response.json({ verified: true });
    }
    if (new Date(record.expires_at).getTime() < Date.now()) {
      return Response.json({ verified: false, expired: true, error: 'That code has expired. Tap resend to get a new one.' });
    }
    if ((record.attempts || 0) >= MAX_ATTEMPTS) {
      return Response.json({ verified: false, locked: true, error: 'Too many tries. Tap resend to get a new code.' });
    }

    if ((await hashCode(user.id, code)) === record.code_hash) {
      await base44.asServiceRole.entities.EmailVerificationCode.update(record.id, {
        verified: true,
        code_hash: '',
      });
      return Response.json({ verified: true });
    }

    await base44.asServiceRole.entities.EmailVerificationCode.update(record.id, {
      attempts: (record.attempts || 0) + 1,
    });
    return Response.json({ verified: false, error: 'That code did not match. Check your email and try again.' });
  } catch (error) {
    console.error('verifyEmailCode failed:', error);
    return Response.json({ error: 'Could not check the code right now. Please try again.' }, { status: 500 });
  }
}