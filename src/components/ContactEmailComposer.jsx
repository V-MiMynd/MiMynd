import { useState } from 'react';
import { Send, Loader2, X } from 'lucide-react';

// Optional extra for the Email action: lets the user put their own words at the
// end of the check-in email. What they write has to be about how they are doing —
// the send side checks for that and refuses anything unrelated, so the note says
// so up front rather than after they tap Send.
export default function ContactEmailComposer({ contactName, sending, onSend, onCancel }) {
  const [draft, setDraft] = useState('');

  return (
    <div className="mt-2 rounded-2xl border border-primary/25 bg-primary/5 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-foreground">What should the email be about?</p>
        <button type="button" onClick={onCancel} aria-label="Close" className="text-muted-foreground hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>

      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={3}
        maxLength={300}
        placeholder="e.g. I'm really stressed about school and could use a talk."
        className="mt-1.5 w-full rounded-xl border border-input bg-card p-2.5 text-xs text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-ring"
      />

      <p className="text-[10px] text-muted-foreground mt-1 leading-snug">
        {contactName} gets your words at the end of our check-in email. It has to be about how you're doing — anything
        unrelated won't send.
      </p>

      <button
        type="button"
        onClick={() => onSend(draft)}
        disabled={sending || !draft.trim()}
        className="mt-2 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold bg-primary text-primary-foreground active:scale-[0.98] transition-transform disabled:opacity-60"
      >
        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send email
      </button>
    </div>
  );
}