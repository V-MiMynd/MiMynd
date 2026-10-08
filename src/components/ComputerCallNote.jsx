import { ExternalLink, MonitorSmartphone } from 'lucide-react';
import { isComputer, WHATSAPP_SETUP_URL } from '@/lib/phone';

// A computer has no dialer, so it cannot ring a contact on its own. Where one is
// used, this points at the thing that fixes it for good: WhatsApp on the web.
// Set up once, then every contact saved here is a message or a call away, and
// both go out end-to-end encrypted. On a phone nothing is shown — Call and Text
// there just open the user's usual calling and messaging apps, which is already
// what they want.
export default function ComputerCallNote({ contacts = [] }) {
  if (!isComputer()) return null;
  if (!contacts.some((c) => c.phone)) return null;

  return (
    <div className="rounded-2xl border border-primary/25 bg-primary/5 p-3">
      <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
        <MonitorSmartphone className="w-4 h-4 text-primary" /> Want to reach them from this computer?
      </p>
      <p className="text-[11px] text-muted-foreground mt-1.5 leading-snug">
        A computer can't ring a phone by itself, so the WhatsApp button above does the work instead: it opens their
        chat, where a message or a call is one tap away. Set it up once, free, on both your phone and this computer.
      </p>
      <a
        href={WHATSAPP_SETUP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/40 text-primary text-xs font-semibold hover:bg-primary/10 transition-colors"
      >
        <ExternalLink className="w-3 h-3" /> Set up WhatsApp
      </a>
    </div>
  );
}