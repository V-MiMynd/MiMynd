// Sends one text message to a phone number.
//
// US carriers run an email-to-SMS gateway, so a message sent to
// <number>@<carrier gateway> arrives as a normal text. That is the only route
// MiMynd uses: it needs no account and no credentials of its own, so texting
// works without anything being configured first.
//
// Gateways are best-effort — a carrier that has retired its gateway, or a number
// on a network we cannot map, will not deliver — so the result is always
// reported back rather than assumed.
//
// Every caller of this module must send a fixed, pre-written line — never text
// typed by a user — and must pass the recipient's consent state: MiMynd asks a
// person before it texts them, and never texts someone who said no.

import { gatewayAddress } from './smsGateway.ts';

export type SmsResult = { sent: boolean; via: 'gateway' | null; error?: string };

type SendOptions = {
  phone?: string;
  carrier?: string;
  text: string;
  userEmail?: string;
  kind?: 'alert' | 'test' | 'reach_out';
  consent?: { requested?: boolean; blocked?: boolean };
};

// Ceiling on texts sent for one user in a day. Generous for real use (an alert
// reaches at most a few contacts) and enough to stop the app being driven as a
// bulk sender.
export const SMS_DAILY_CAP = 15;

// Every send is recorded so the cap can be counted. Both helpers are
// best-effort: bookkeeping must never be the reason a check-in text fails.
async function overDailyCap(base44: any, userEmail: string): Promise<boolean> {
  if (!userEmail) return true;
  try {
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const recent = await base44.asServiceRole.entities.SmsSendLog.filter(
      { owner_email: userEmail, created_date: { $gte: since } },
      '-created_date',
      SMS_DAILY_CAP + 1,
    );
    return (recent || []).length >= SMS_DAILY_CAP;
  } catch {
    return true;
  }
}

async function logSend(base44: any, userEmail: string, number: string, kind?: string) {
  if (!userEmail) return;
  try {
    await base44.asServiceRole.entities.SmsSendLog.create({
      owner_email: userEmail,
      recipient: String(number || '').replace(/\D/g, '').slice(-4),
      kind: kind || 'reach_out',
    });
  } catch {
    /* never let logging interfere with a send */
  }
}

export async function sendSms(
  base44: any,
  { phone, carrier, text, userEmail, kind, consent }: SendOptions,
): Promise<SmsResult> {
  // Consent first: they must have been asked, and must not have said no.
  if (!consent?.requested) {
    return {
      sent: false,
      via: null,
      error: 'MiMynd checks with a contact before texting them. Add their email so we can send them a note first, then try again.',
    };
  }
  if (consent?.blocked) {
    return {
      sent: false,
      via: null,
      error: 'This contact asked not to be contacted through MiMynd. Call or text them from your own phone instead.',
    };
  }

  if (await overDailyCap(base44, String(userEmail || ''))) {
    return {
      sent: false,
      via: null,
      error: 'You have reached today\u2019s limit for texts from MiMynd. Call or text them from your phone instead.',
    };
  }

  // The contact's own carrier gateway is the route: no credentials, no account,
  // and nothing for the app to have switched on.
  const to = gatewayAddress(String(phone || ''), String(carrier || ''));
  if (to) {
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to,
        subject: 'MiMynd',
        text,
        from_name: 'MiMynd',
      });
      await logSend(base44, String(userEmail || ''), String(phone || ''), kind);
      return { sent: true, via: 'gateway' };
    } catch (e) {
      console.error('carrier gateway send failed', e);
    }
  }

  return {
    sent: false,
    via: null,
    error: 'Could not send that text right now. Text them from your own phone instead.',
  };
}