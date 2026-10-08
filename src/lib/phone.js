// tel: / sms: links only dial reliably when the number has no spaces, dashes or
// brackets. Keep a leading "+" for international numbers and strip everything
// else, so a number typed as "(555) 123-4567" still opens the dialer / messages.

function normalize(raw) {
  const s = String(raw || '').trim();
  const digits = s.replace(/\D/g, '');
  if (!digits) return null;
  return `${s.startsWith('+') ? '+' : ''}${digits}`;
}

export function telHref(phone) {
  const n = normalize(phone);
  return n ? `tel:${n}` : null;
}

export function smsHref(phone) {
  const n = normalize(phone);
  return n ? `sms:${n}` : null;
}

// A number the way Google Voice's web links expect it: full international form.
// Its links only open the right thread when the number carries its country
// code, so a bare "(555) 123-4567" becomes +15551234567.
function toE164(raw) {
  const s = String(raw || '').trim();
  const digits = s.replace(/\D/g, '');
  if (!digits) return null;
  if (s.startsWith('+')) return `+${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  if (digits.length === 10) return `+1${digits}`;
  return `+${digits}`;
}

// Chrome hands tel:/sms: links to the operating system, and a computer has no
// dialer or messaging app to catch them. Google Voice's own web links do work
// in a browser: they open a call or a text thread on the number. Only useful to
// someone who has set Google Voice up — without it the link lands on sign-in,
// which is the honest next step rather than a tap that does nothing.
export function googleVoiceCallHref(phone) {
  const n = toE164(phone);
  return n ? `https://voice.google.com/u/0/calls?a=nc,${encodeURIComponent(n)}` : null;
}

export function googleVoiceTextHref(phone) {
  const n = toE164(phone);
  return n ? `https://voice.google.com/u/0/messages?itemId=t.${encodeURIComponent(n)}` : null;
}

// True on a device with no dialer: a real computer. Phones and tablets report a
// coarse pointer, so anything explaining how to reach a helpline from a computer
// is only shown where it is actually needed. Matches CrisisDialGuard's rule.
export function isComputer() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return !window.matchMedia('(pointer: coarse)').matches;
}

// Copying is the only thing that actually gets a computer user in touch: a
// desktop browser has no dialer to hand a tel: link to.
export async function copyText(value) {
  const text = String(value || '').trim();
  if (!text) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers or embedded frames without the async clipboard API.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
}