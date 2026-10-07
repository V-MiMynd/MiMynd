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

// For names passed to SendEmail as template variables: trimmed, brace-stripped
// and escaped, falling back to a safe label when nothing usable is left.
export function cleanTemplateName(value: any, fallback: string): string {
  const cleaned = String(value ?? '')
    .replace(/[{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_TEMPLATE_NAME);
  return escapeHtml(cleaned || fallback);
}