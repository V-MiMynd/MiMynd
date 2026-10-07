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

// Names in a text come from fields the user can edit (a contact's name, their own
// display name). They are length-capped and stripped of control characters,
// braces and anything link-like, so nobody can use the app's own number to text
// a stranger arbitrary content — the message stays the fixed line below.
const MAX_NAME = 30;
const MAX_BODY = 160;

function smsName(value: string, fallback: string): string {
  const cleaned = String(value || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[{}<>]/g, ' ')
    .replace(/(https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|io|co|ru|xyz|info|link|me|app|site|online|shop)\b)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME)
    .trim();
  return cleaned || fallback;
}

// Kept under 160 characters: carriers split anything longer into multiple texts.
export function smsBody(
  kind: 'alert' | 'test' | 'reach_out',
  contactName: string,
  userName: string,
): string {
  const name = smsName(contactName, 'there');
  const who = smsName(userName, 'Your friend');
  let message: string;
  if (kind === 'alert') {
    message = `MiMynd: hi ${name}, ${who} may be going through a really hard moment right now. Please check in on them when you can.`;
  } else if (kind === 'test') {
    message = `MiMynd test: hi ${name}, ${who} added you as an emergency contact. If you got this, texts can reach you.`;
  } else {
    message = `MiMynd: hi ${name}, ${who} reached out and would love to hear from you when you have a moment. No pressure.`;
  }
  return message.slice(0, MAX_BODY);
}