import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Emails ONE of the signed-in user's own emergency contacts, using the same
// check-in email the automatic crisis alert sends, so a tap on "Email" reaches
// the contact for real. The user may add their own words to it, but only about
// how they are doing: a note that is not about their mental health is refused
// rather than sent. Journal and check-in content is never included.
//
// Only ever touches the caller's own contact: ownership is verified in the query,
// never assumed.

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Deliberately broad — a note only has to be remotely about how they are doing to
// go through, so this catches the everyday words a person would use. A miss here
// means a genuine note is refused, so err on the side of letting it through.
const MENTAL_HEALTH_RE = /(feel|mood|emotion|mental|anx|stress|overwhelm|panic|depress|sad|unhappy|hopeless|helpless|worthless|self.?harm|suicid|hurt|cry|tears|lonely|alone|isolat|burn.?out|exhaust|tired|sleep|insomnia|nightmare|worr|scare|scary|afraid|fear|nervous|pressure|exam|test|grade|school|college|homework|deadline|bully|fight|argu|friend|family|relationship|breakup|grief|loss|died|death|anger|angry|frustrat|irrita|shame|ashamed|guilt|confiden|self.?esteem|body image|disorder|addict|safe|crisis|support|struggl|therap|counsel|hard time|bad day|rough day|not okay|not ok|numb|empty|lost|stuck|unmotivat|focus|concentrat|motivation|energy|check in|check on me|call me|reach out|talk|listen|help|need you|miss you|over it|meltdown|spiral)/i;

const MAX_NOTE = 300;

const LINK_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|ru|xyz|info|link|me|app|site|online|shop)\b)/i;

// The note goes into the email body as text, so it is escaped rather than treated
// as markup, and template braces are dropped so it cannot read as a placeholder.
function cleanNote(value: string): string {
  return String(value || '')
    .replace(/[{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NOTE);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Names written into the check-in email come from records the user can edit
// (EmergencyContact.name, UserProfile.contact_name), so they are trimmed,
// brace-stripped (so they cannot read as a template placeholder) and escaped
// rather than treated as markup.
function cleanName(value: string, fallback: string): string {
  const cleaned = String(value || '')
    .replace(/[{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
  return escapeHtml(cleaned || fallback);
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const contactId = String(body?.contact_id || '').trim();
    const note = cleanNote(body?.note);
    if (!contactId) {
      return Response.json({ sent: false, error: 'Missing contact.' }, { status: 400 });
    }

    // Only ever the caller's own contacts — resolve the target from that small
    // owned set instead of trusting an id on its own.
    const contacts = await base44.entities.EmergencyContact.filter(
      { created_by: user.email },
      'sort_order',
      10,
    );
    const contact = (contacts || []).find((c) => c.id === contactId);
    if (!contact) {
      return Response.json({ sent: false, error: 'Contact not found.' }, { status: 404 });
    }

    // A note is about how the user is doing — links are never needed, and the
    // check-in email is a trusted safety notification, so anything link-like is
    // refused instead of delivered under the MiMynd brand.
    if (note && LINK_RE.test(note)) {
      return Response.json({
        sent: false,
        reason: 'link',
        error: 'Notes to your contact cannot include links. Try writing about how you are doing instead.',
      });
    }

    if (note && !MENTAL_HEALTH_RE.test(note)) {
      return Response.json({
        sent: false,
        reason: 'off_topic',
        error: 'That does not look related to your mental health, so we did not send it. Try writing about how you are doing.',
      });
    }

    const email = String(contact.email || '').trim();
    if (!EMAIL_RE.test(email)) {
      return Response.json({
        sent: false,
        reason: 'no_email',
        error: 'Add an email address for this contact to email them.',
      });
    }

    // Contacts know the person, not their MiMynd username, so the name they set
    // on the emergency contacts card is what the email uses.
    const profiles = await base44.entities.UserProfile.filter({ created_by: user.email }, '-created_date', 1);
    const displayName = (profiles?.[0]?.contact_name || '').trim() || user.full_name || 'Someone you care about';

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      template_name: 'EmergencyCheckIn',
      variables: {
        contact_name: cleanName(contact.name, 'there'),
        user_name: cleanName(displayName, 'Someone you care about'),
        note_sentence: note ? ` They wanted you to know: \u201c${escapeHtml(note)}\u201d` : '',
      },
      from_name: 'MiMynd',
    });

    return Response.json({ sent: true });
  } catch (error) {
    return Response.json({ sent: false, error: error.message }, { status: 500 });
  }
}