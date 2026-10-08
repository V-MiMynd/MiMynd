import { useEffect, useState } from 'react';
import { Phone, MessageSquare, MessageCircle, Mail, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { telHref, smsHref, copyText, whatsappChatHref } from '@/lib/phone';
import { MODES, STORAGE_KEY as SCHOOL_WEEK_KEY } from '@/components/SchoolEventMode';
import ContactEmailComposer from '@/components/ContactEmailComposer';

// The ways to reach one emergency contact. A phone or tablet hands Call and Text
// to the default dialer and messaging app. A computer has neither, so it gets
// WhatsApp instead: its web link opens the conversation with that number, where
// messaging them and calling them are both one tap, and both end-to-end
// encrypted. Email is always sent by the app itself — the same check-in email
// the automatic crisis alert sends, with the user's own words at the end of it
// if they add any.

export default function ContactActions({ contact }) {
  const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches;
  const [note, setNote] = useState(null); // { text, tone: 'ok' | 'warn' }
  // Email is the only reach-out the app sends itself, so this tracks that one
  // send and nothing else: tapping Email only shows loading on Email.
  const [busy, setBusy] = useState(null);
  const [writing, setWriting] = useState(false);
  // The WhatsApp button wears the icon of the week the user set on their home
  // screen (Finals Week, On Break, Regular Week …), so the button matches the
  // week they are actually having. Its usual chat icon stands in until then.
  const [weekMode] = useState(() => {
    if (typeof window === 'undefined') return null;
    const id = window.localStorage.getItem(SCHOOL_WEEK_KEY);
    return MODES.find((m) => m.id === id) || null;
  });
  const WhatsAppIcon = weekMode?.icon || MessageCircle;

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 3400);
    return () => clearTimeout(t);
  }, [note]);

  // If the app cannot send it itself, hand the details over so they can still
  // reach their contact from their own phone or mail app.
  const withFallback = async (value, message, what = 'Number') => {
    if (isTouch || !value) return message;
    const ok = await copyText(value);
    return ok ? `${message} ${what} copied.` : message;
  };

  // Email is sent by the app, with the same check-in email the automatic crisis
  // alert uses, so the contact is actually reached rather than the address only
  // copied.
  // Only an email goes out here. If the user added their own words, those have to
  // be about how they are doing — anything unrelated is refused, not sent.
  const sendEmail = async (draft = '') => {
    if (busy) return;
    setBusy('email');
    try {
      const res = await base44.functions.invoke('sendContactEmail', { contact_id: contact.id, note: draft });
      const data = res?.data || {};
      if (data.sent) {
        setNote({ text: `Check-in email sent to ${contact.name}.`, tone: 'ok' });
        setWriting(false);
      } else if (data.reason) {
        setNote({ text: data.error || 'Could not send that email.', tone: 'warn' });
      } else {
        setNote({ text: await withFallback(contact.email, data.error || 'Could not send that email.', 'Address'), tone: 'warn' });
      }
    } catch (e) {
      setNote({ text: await withFallback(contact.email, e?.response?.data?.error || 'Could not send that email.', 'Address'), tone: 'warn' });
    } finally {
      setBusy(null);
    }
  };

  // Email goes out straight away, carrying the words the user added if any.
  const handleEmail = () => {
    if (busy || !contact.email) return;
    sendEmail('');
  };

  // A phone hands the number to its own dialer and messaging app. A computer has
  // neither, so it opens the contact in WhatsApp instead, where a message or a
  // call both go out from the browser over an encrypted connection.
  const callHref = isTouch && contact.phone ? telHref(contact.phone) : null;
  const textHref = isTouch && contact.phone ? smsHref(contact.phone) : null;
  const whatsappHref = !isTouch && contact.phone ? whatsappChatHref(contact.phone) : null;

  const btn = 'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold active:scale-[0.98] transition-transform';

  return (
    <div className="mt-3">
      <div className="flex gap-2">
        {callHref && (
          <a href={callHref} className={`${btn} bg-primary text-primary-foreground`}>
            <Phone className="w-4 h-4" /> Call
          </a>
        )}
        {textHref && (
          <a href={textHref} className={`${btn} bg-accent text-accent-foreground`}>
            <MessageSquare className="w-4 h-4" /> Text
          </a>
        )}
        {whatsappHref && (
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${btn} bg-primary text-primary-foreground`}>
            <WhatsAppIcon className="w-4 h-4" /> WhatsApp
          </a>
        )}
        {contact.email && (
          <button type="button" onClick={handleEmail} disabled={busy === 'email'} className={`${btn} bg-secondary text-secondary-foreground disabled:opacity-60`}>
            {busy === 'email' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Email
          </button>
        )}
      </div>

      {whatsappHref && (
        <p className="mt-2 text-[11px] text-muted-foreground leading-snug">
          Opens WhatsApp with this number: message them there, or tap the phone icon to call. Both are end-to-end
          encrypted, and they need WhatsApp too.
        </p>
      )}

      {contact.email && !writing && (
        <button
          type="button"
          onClick={() => setWriting(true)}
          className="mt-2 w-full text-[11px] font-bold text-primary hover:underline"
        >
          Want to add your own words to the email?
        </button>
      )}

      {contact.email && writing && (
        <ContactEmailComposer
          contactName={contact.name}
          sending={busy === 'email'}
          onSend={sendEmail}
          onCancel={() => setWriting(false)}
        />
      )}

      {note && (
        <p className={`text-[11px] font-bold mt-1.5 text-center ${note.tone === 'warn' ? 'text-amber-600' : 'text-emerald-600'}`}>
          {note.text}
        </p>
      )}
    </div>
  );
}