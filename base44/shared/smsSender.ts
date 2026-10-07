// Sends one text message to a phone number.
//
// Preferred route is Twilio (real SMS, works for any carrier and from any
// country) once the app has Twilio credentials saved. Until then it falls back
// to the contact's carrier email-to-SMS gateway — best-effort, US only, and
// some carriers (e.g. AT&T) have retired that route entirely.
//
// Credentials, set from the app dashboard's Secrets page:
//   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER
//
// Every caller of this module must send a fixed, pre-written line — never text
// typed by a user — and must pass the recipient's consent state: MiMynd asks a
// person before it texts them, and never texts someone who said no.

import { secrets } from 'base44:runtime';
import { gatewayAddress } from './smsGateway.ts';

type TwilioConfig = { sid: string; token: string; from: string };

// Never throws: an unset secret must not take the whole function down.
function twilioConfig(): TwilioConfig | null {
  try {
    const sid = String(secrets.get('TWILIO_ACCOUNT_SID') || '').trim();
    const token = String(secrets.get('TWILIO_AUTH_TOKEN') || '').trim();
    const from = String(secrets.get('TWILIO_FROM_NUMBER') || '').trim();
    if (!sid || !token || !from) return null;
    return { sid, token, from };
  } catch {
    return null;
  }
}

// True once Twilio credentials are saved, so callers can tell "not switched on
// for this app yet" apart from "that message did not go through".
export function textingConfigured(): boolean {
  return twilioConfig() !== null;
}

// Twilio wants E.164 (+15551234567). Only US numbers are accepted: MiMynd texts
// the user's own emergency contacts, who are US numbers, and refusing anything
// else stops the app's number from being used to text arbitrary international
// destinations.
function toE164(phone: string): string | null {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return null;
}

export type SmsResult = { sent: boolean; via: 'twilio' | 'gateway' | null; error?: string };

type SendOptions = {
  phone?: string;
  carrier?: string;
  text: string;
  userEmail?: string;
  kind?: 'alert' | 'test' | 'reach_out';
  consent?: { requested?: boolean; blocked?: boolean };
};

// Ceiling on texts sent for one user in a day. Generous for real use (an alert
// reaches at most a few contacts) and enough to stop the app's number being
// driven as a bulk sender.
export const SMS_DAILY_CAP = 15;

// Every send is recorded so the cap can be counted. Both helpers are
// best-effort: bookkeeping must never be the reason a check-in text fails.
async function overDailyCap(base44: any, userEmail: string): Promise<boolean> {
  if (!userEmail) return false;
  try {
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const recent = await base44.asServiceRole.entities.SmsSendLog.filter(
      { owner_email: userEmail, created_date: { $gte: since } },
      '-created_date',
      SMS_DAILY_CAP + 1,
    );
    return (recent || []).length >= SMS_DAILY_CAP;
  } catch {
    return false;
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

  const config = twilioConfig();
  const number = toE164(String(phone || ''));

  if (config && number) {
    try {
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${config.sid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${btoa(`${config.sid}:${config.token}`)}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            To: number,
            From: config.from,
            Body: text,
          }).toString(),
        },
      );
      if (res.ok) {
        await logSend(base44, String(userEmail || ''), number, kind);
        return { sent: true, via: 'twilio' };
      }
      const detail = await res.json().catch(() => ({}));
      return {
        sent: false,
        via: 'twilio',
        error: detail?.message
          ? `Could not send that text: ${detail.message}`
          : 'Could not send that text right now.',
      };
    } catch (e) {
      console.error('twilio send failed', e);
      return { sent: false, via: 'twilio', error: 'Could not reach the texting service.' };
    }
  }

  if (config && !number) {
    return {
      sent: false,
      via: 'twilio',
      error: 'That phone number does not look like a mobile number. Check it in this contact\u2019s details.',
    };
  }

  // No Twilio yet: try the contact's carrier email-to-SMS gateway.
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
    error: 'Texting is not switched on for this app yet. Copy the number and text them from your phone.',
  };
}