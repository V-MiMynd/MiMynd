import { useEffect, useState } from 'react';
import { Phone, MessageSquare, Mail, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { telHref, smsHref, copyText } from '@/lib/phone';
import ContactEmailComposer from '@/components/ContactEmailComposer';

// The three ways to reach one emergency contact. On a phone or tablet Call and
// Text hand the number to the default dialer and messaging app, so both go out
// through Google Voice when it is set as the default there. A computer has no
// dialer, so Call and Text copy the number and open the matching Google Voice tab
// ready to paste. Email is sent by the app itself — the same check-in email the
// automatic crisis alert sends, with the user's own words at the end of it if
// they add any.

// Google Voice web tabs: where a computer calls or texts from the user's own
// number. Neither accepts a number in the URL, so the number is copied first.
const VOICE_CALLS_URL = 'https://voice.google.com/u/0/calls';
const VOICE_MESSAGES_URL = 'https://voice.google.com/u/0/messages';

export default function ContactActions({ contact }) {
  const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches;
  const [note, setNote] = useState(null); // { text, tone: 'ok' | 'warn' }
  // Email is the only reach-out the app sends itself, so this tracks that one
  // send and nothing else: tapping Email only shows loading on Email.
  const [busy, setBusy] = useState(null);
  const [writing, setWriting] = useState(false);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 3400);
    return () => clearTimeout(t);
  }, [note]);

  // Copy the number, then open the Google Voice tab it belongs in, so a computer
  // user can paste it and reach the contact from their own number.
  const openGoogleVoice = async (url, what) => {
    const ok = await copyText(contact.phone);
    window.open(url, '_blank', 'noopener,noreferrer');
    setNote(ok
      ? { text: `${what} copied. Paste it into Google Voice.`, tone: 'ok' }
      : { text: 'Opening Google Voice…', tone: 'warn' });
  };

  const handleCall = () => {
    if (!isTouch && contact.phone) openGoogleVoice(VOICE_CALLS_URL, 'Number');
  };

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

  // On a computer the sms: link goes nowhere, so Text hands the number to Google
  // Voice instead of the phone's own messaging app.
  const handleText = (e) => {
    if (isTouch) return;
    e.preventDefault();
    if (!contact.phone) return;
    openGoogleVoice(VOICE_MESSAGES_URL, 'Number');
  };

  // Email goes out straight away, carrying the words the user added if any.
  const handleEmail = () => {
    if (busy || !contact.email) return;
    sendEmail('');
  };

  const btn = 'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold active:scale-[0.98] transition-transform';

  return (
    <div className="mt-3">
      <div className="flex gap-2">
        {contact.phone && (
          <a href={telHref(contact.phone)} onClick={handleCall} className={`${btn} bg-primary text-primary-foreground`}>
            <Phone className="w-4 h-4" /> Call
          </a>
        )}
        {contact.phone && (
          <a href={smsHref(contact.phone)} onClick={handleText} className={`${btn} bg-accent text-accent-foreground`}>
            <MessageSquare className="w-4 h-4" /> Text
          </a>
        )}
        {contact.email && (
          <button type="button" onClick={handleEmail} disabled={busy === 'email'} className={`${btn} bg-secondary text-secondary-foreground disabled:opacity-60`}>
            {busy === 'email' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Email
          </button>
        )}
      </div>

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