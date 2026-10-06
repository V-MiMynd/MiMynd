import { useEffect, useState } from 'react';
import { Phone, MessageSquare, Mail, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { telHref, smsHref, copyText } from '@/lib/phone';

// The three ways to reach one emergency contact. A phone or tablet hands tel:/sms:
// straight to the dialer. A computer has no dialer or messages app, so Call and
// Email copy the details, and Text is sent for real by the app — so reaching out
// works from a desktop too.
export default function ContactActions({ contact }) {
  const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches;
  const [note, setNote] = useState(null); // { text, tone: 'ok' | 'warn' }
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 3400);
    return () => clearTimeout(t);
  }, [note]);

  const copy = (value, text) => {
    copyText(value).then((ok) => { if (ok) setNote({ text, tone: 'ok' }); });
  };

  const handleCall = () => {
    if (!isTouch && contact.phone) copy(contact.phone, 'Number copied. Dial it from your phone.');
  };

  const handleEmail = () => {
    if (!isTouch && contact.email) copy(contact.email, 'Address copied. Email them from your phone or mail app.');
  };

  // If the app cannot send the text itself, hand the number over so they can
  // still reach their contact from their own phone.
  const withFallback = async (message) => {
    if (isTouch || !contact.phone) return message;
    const ok = await copyText(contact.phone);
    return ok ? `${message} Number copied.` : message;
  };

  const sendSms = async (kind) => {
    setSending(true);
    try {
      const res = await base44.functions.invoke('sendContactSms', { contact_id: contact.id, kind });
      const data = res?.data || {};
      if (data.sent) {
        setNote({ text: kind === 'test' ? 'Test text sent.' : 'Text sent to them.', tone: 'ok' });
      } else {
        setNote({ text: await withFallback(data.error || 'Could not send that text.'), tone: 'warn' });
      }
    } catch (e) {
      setNote({ text: await withFallback(e?.response?.data?.error || 'Could not send that text.'), tone: 'warn' });
    } finally {
      setSending(false);
    }
  };

  // On a computer the sms: link goes nowhere, so Text sends the message instead.
  const handleText = (e) => {
    if (isTouch) return;
    e.preventDefault();
    if (sending || !contact.phone) return;
    sendSms('reach_out');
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
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />} Text
          </a>
        )}
        {contact.email && (
          <a href={`mailto:${contact.email}`} onClick={handleEmail} className={`${btn} bg-secondary text-secondary-foreground`}>
            <Mail className="w-4 h-4" /> Email
          </a>
        )}
      </div>

      {contact.phone && (
        <button
          type="button"
          onClick={() => sendSms('test')}
          disabled={sending}
          className="mt-2 w-full text-[11px] font-bold text-primary hover:underline disabled:opacity-60"
        >
          Send a test text to {contact.name}
        </button>
      )}

      {note && (
        <p className={`text-[11px] font-bold mt-1.5 text-center ${note.tone === 'warn' ? 'text-amber-600' : 'text-emerald-600'}`}>
          {note.text}
        </p>
      )}
    </div>
  );
}