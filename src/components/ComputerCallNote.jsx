import { ExternalLink, MonitorSmartphone } from 'lucide-react';
import { BROWSER_CALL_SERVICES } from '@/lib/crisisLines';
import { isComputer } from '@/lib/phone';

// A computer has no dialer, so it cannot ring a contact on its own. Rather than
// leave a desktop user stuck, point them at the one thing that fixes it for
// good: their own browser phone. Set up once, then every contact they saved is
// callable from this computer whenever they need them. On a phone nothing is
// shown — Call and Text there just open the user's usual calling and messaging
// apps, which is already what they want.
export default function ComputerCallNote({ contacts = [] }) {
  if (!isComputer()) return null;
  if (!contacts.some((c) => c.phone)) return null;
  const voice = BROWSER_CALL_SERVICES[0];
  if (!voice) return null;

  return (
    <div className="rounded-2xl border border-primary/25 bg-primary/5 p-3">
      <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
        <MonitorSmartphone className="w-4 h-4 text-primary" /> Want to call them from this computer?
      </p>
      <p className="text-[11px] text-muted-foreground mt-1.5 leading-snug">
        A computer can't ring a phone by itself. Make your own free {voice.name} account once, and the Call and Text
        buttons above will reach your contact straight from this computer.
      </p>
      <a
        href={voice.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/40 text-primary text-xs font-semibold hover:bg-primary/10 transition-colors"
      >
        <ExternalLink className="w-3 h-3" /> Set up {voice.name}
      </a>
    </div>
  );
}