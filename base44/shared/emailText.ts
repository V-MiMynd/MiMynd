// Shared escaping for values that end up in email bodies or email templates.
//
// Anything a user can edit — a profile name, an emergency contact name, a
// journal title, a stored mood value — must be escaped before it reaches HTML,
// and a value that is interpolated into an email *template* must also lose its
// braces so it cannot read as a placeholder. Keeping this in one place matters:
// a private copy per function is how the same missing-escape bug turns up twice.

// Characters that could open markup are replaced with their entities. Escaping
// `&` first means the entities introduced here are never re-escaped.
export function escapeHtml(value: any): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch] as string);
}

export const MAX_TEMPLATE_NAME = 60;

// Shared by notes and names; include arbitrary domain suffixes, not a TLD list.
export const LINK_RE = /(?:[a-z][a-z0-9+.-]*:\/\/|www\.|@|[\p{L}\p{N}][\p{L}\p{N}-]*[.\u3002\uff0e\uff61][\p{L}\p{N}-]+)/iu;

// Name-only text, never a URL, instruction, markup or template placeholder.
// Reject the entire unsafe value rather than leave a partial phishing sentence.
export function cleanTemplateName(value: any, fallback: string): string {
  const cleaned = String(value ?? '').normalize('NFKC').trim();
  const safe = cleaned.length <= MAX_TEMPLATE_NAME
    && !LINK_RE.test(cleaned)
    && /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u.test(cleaned);
  return escapeHtml(safe ? cleaned : fallback);
}