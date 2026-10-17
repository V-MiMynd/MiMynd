// Shared text handling for values that end up in emails.
//
// Two different rules, and mixing them up is how the same bug turns up twice:
//
// * A value inserted into an email *template* (SendEmail with template_name) must
//   be passed RAW. The template engine escapes the value as it substitutes it, so
//   a value that is escaped here as well reaches the reader as literal entities —
//   a typed apostrophe arriving as "&#39;". templateText() prepares such a value:
//   it trims it and drops its braces so it cannot read as a placeholder.
// * A value inserted into a hand-built HTML `body` (no template) must be escaped
//   with escapeHtml(), because nothing else escapes it.

// Characters that could open markup are replaced with their entities. Escaping
// `&` first means the entities introduced here are never re-escaped. Use this for
// values going into a hand-built HTML body, never for a template variable.
export function escapeHtml(value: any): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch] as string);
}

// Value for an email-template variable: the reader's own text, unescaped (the
// template engine does that), with any braces removed so it cannot be read as a
// placeholder of its own.
export function templateText(value: any): string {
  return String(value ?? '').replace(/[{}]/g, '').trim();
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
  return templateText(safe ? cleaned : fallback);
}