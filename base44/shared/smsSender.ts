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
// typed by a user.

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

// Twilio wants E.164 (+15551234567). US numbers are the norm here, so a bare
// 10-digit number gets the +1.
function toE164(phone: string): string | null {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  if (digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}

export type SmsResult = { sent: boolean; via: 'twilio' | 'gateway' | null; error?: string };

export async function sendSms(
  base44: any,
  { phone, carrier, text }: { phone?: string; carrier?: string; text: string },
): Promise<SmsResult> {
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
      if (res.ok) return { sent: true, via: 'twilio' };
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