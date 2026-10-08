import { useState } from 'react';
import { CheckCircle2, Clock, MailX, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';

// Adding someone emails them to check they are okay being this person's
// emergency contact. This shows where that check stands and lets the user send
// it again. No reply counts as a yes; a "no" stops MiMynd contacting them.
export default function ContactConsentStatus({ contact }) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const email = (contact.email || '').trim();
  const askedForThisAddress = Boolean(contact.consent_requested_date)
    && (contact.consent_email || '').trim().toLowerCase() === email.toLowerCase();
  const declined = contact.consent_status === 'declined';
  const answeredYes = contact.consent_status === 'ok' && Boolean(contact.consent_response_date)
    && (contact.consent_email || '').trim().toLowerCase() === email.toLowerCase();

  const ask = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await base44.functions.invoke('sendContactConsent', { contact_id: contact.id });
      if (!res?.data?.sent) setError(res?.data?.error || 'Could not send that message.');
      queryClient.invalidateQueries({ queryKey: ['emergencyContacts'] });
    } catch (e) {
      setError(e?.response?.data?.error || 'Could not send that message.');
    } finally {
      setBusy(false);
    }
  };

  if (!email) {
    return (
      <p className="mt-2 text-[11px] text-amber-600 flex items-center gap-1">
        <MailX className="w-3 h-3" /> Add an email so we can check they are okay with this first.
      </p>
    );
  }

  let note;
  if (declined) {
    note = (
      <p className="text-[11px] text-rose-600 flex items-center gap-1">
        <MailX className="w-3 h-3" /> They asked not to be contacted through MiMynd. You can still call or text them yourself.
      </p>
    );
  } else if (answeredYes) {
    note = (
      <p className="text-[11px] text-emerald-600 flex items-center gap-1">
        <CheckCircle2 className="w-3 h-3" /> <strong>Responded</strong> · They received the email and clicked Yes.
      </p>
    );
  } else if (askedForThisAddress) {
    note = (
      <p className="text-[11px] text-slate-500 flex items-center gap-1">
        <Clock className="w-3 h-3" /> We asked them by email. No reply counts as a yes.
      </p>
    );
  } else {
    note = (
      <p className="text-[11px] text-amber-600 flex items-center gap-1">
        <Clock className="w-3 h-3" /> We haven't asked them yet.
      </p>
    );
  }

  return (
    <div className="mt-2 space-y-1.5">
      {note}
      {error && <p className="text-[11px] font-semibold text-red-600">{error}</p>}
      {!declined && (
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-[11px] rounded-lg"
          onClick={ask}
          disabled={busy}
        >
          <Send className="w-3 h-3 mr-1" />
          {busy ? 'Sending…' : askedForThisAddress ? 'Send the message again' : 'Ask if this is okay'}
        </Button>
      )}
    </div>
  );
}