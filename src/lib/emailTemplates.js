/**
 * Downloadable copies of the app's emails.
 *
 * The app sends the templates in base44/emails/*.html. Those live server-side and
 * cannot be bundled into the app, so each one is kept here as a byte-for-byte
 * copy for people to download. The copies below are snapshots: they are what the
 * download buttons offer, and they do not affect the emails the app sends.
 */
const files = import.meta.glob('./emailTemplateFiles/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});

// Friendly names and the moment each email goes out. Display order follows this list.
const META = {
  EmailVerification: {
    name: 'Email verification',
    sent: 'Sent when someone signs up and confirms their email address.',
    variables: ['first_name', 'otp_code'],
  },
  PasswordReset: {
    name: 'Password reset',
    sent: 'Sent when someone asks to reset their password.',
    variables: ['first_name', 'action_url'],
  },
  UserInvite: {
    name: 'Invite',
    sent: 'Sent when someone is invited to join the app.',
    variables: ['first_name', 'action_url'],
  },
  AccessApproved: {
    name: 'Access approved',
    sent: 'Sent when a request to join is approved.',
    variables: ['first_name', 'action_url'],
  },
  EmergencyCheckIn: {
    name: 'Emergency check-in',
    sent: 'Sent to a trusted contact when someone asks them to check in.',
    variables: ['contact_name', 'user_name', 'note_sentence'],
  },
};

const ORDER = Object.keys(META);

export const EMAIL_TEMPLATES = Object.entries(files)
  .map(([path, content]) => {
    const key = path.split('/').pop().replace(/\.html$/, '');
    const meta = META[key] || { name: key, sent: '', variables: [] };
    return {
      key,
      name: meta.name,
      sent: meta.sent,
      variables: meta.variables,
      content,
      kb: Math.max(1, Math.round(content.length / 1024)),
      filename: `MiMynd-${key}.html`,
    };
  })
  .sort((a, b) => {
    const ai = ORDER.indexOf(a.key);
    const bi = ORDER.indexOf(b.key);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

/** Saves one template to the user's downloads as a reusable .html file. */
export function downloadEmailTemplate(template) {
  const blob = new Blob([template.content], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = template.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}