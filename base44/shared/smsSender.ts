// Fail closed: saved contacts are caller-editable and do not prove recipient
// consent. Neither Twilio nor carrier gateways may send until a separate,
// server-controlled opt-in/opt-out flow verifies the exact recipient number.
// Do not trust consent flags on EmergencyContact: its owner can edit them.
export type SmsResult = { sent: boolean; via: 'twilio' | 'gateway' | null; error?: string };

export function textingConfigured(): boolean {
  return false;
}

export async function sendSms(_base44: any, _options: any): Promise<SmsResult> {
  return {
    sent: false,
    via: null,
    error: 'MiMynd cannot send texts without verified recipient consent. Call or text this contact from your phone instead.',
  };
}