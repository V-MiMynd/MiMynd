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