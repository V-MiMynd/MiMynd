// Emergency contacts can be texted even from a computer with no phone service:
// US carriers run an email-to-SMS gateway, so a message sent to
// <number>@<carrier gateway> arrives as a normal text. That is how MiMynd makes
// "Text" work on a desktop, where there is no messages app to hand the number to.
//
// Gateways are best-effort: a carrier that has retired its gateway, or a number
// on a network we cannot map, will not deliver — callers report that back rather
// than pretending the text went out.
//
// Keys must stay in sync with the picker in src/lib/carriers.js.

const GATEWAYS: Record<string, string> = {
  att: 'txt.att.net',
  verizon: 'vtext.com',
  tmobile: 'tmomail.net',
  sprint: 'messaging.sprintpcs.com',
  metro: 'mymetropcs.com',
  boost: 'sms.myboostmobile.com',
  cricket: 'sms.cricketwireless.net',
  googlefi: 'msg.fi.google.com',
  mint: 'tmomail.net',
  visible: 'vtext.com',
  xfinity: 'vtext.com',
  uscellular: 'email.uscc.net',
  straighttalk: 'vtext.com',
  tracfone: 'mmst5.tracfone.com',
  consumer: 'mailmymobile.net',
};

// Turn a saved phone + carrier into the gateway address, or null when we cannot
// route it (unknown carrier, or a number that is not a US 10-digit one).
export function gatewayAddress(phone: string, carrier: string): string | null {
  const domain = GATEWAYS[String(carrier || '').trim().toLowerCase()];
  if (!domain) return null;
  const digits = String(phone || '').replace(/\D/g, '');
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (national.length !== 10) return null;
  return `${national}@${domain}`;
}

// Kept under 160 characters: carriers split anything longer into multiple texts.
export function smsBody(
  kind: 'alert' | 'test' | 'reach_out',
  contactName: string,
  userName: string,
): string {
  const name = String(contactName || '').trim() || 'there';
  if (kind === 'alert') {
    return `MiMynd: hi ${name}, ${userName} may be going through a really hard moment right now. Please check in on them when you can.`;
  }
  if (kind === 'test') {
    return `MiMynd test: hi ${name}, ${userName} added you as an emergency contact. If you got this, texts can reach you.`;
  }
  return `MiMynd: hi ${name}, ${userName} reached out and would love to hear from you when you have a moment. No pressure.`;
}