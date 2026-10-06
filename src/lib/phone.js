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