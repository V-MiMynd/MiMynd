import { MessageSquare, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { BROWSER_CALL_SERVICES } from '@/lib/crisisLines';
import { isComputer } from '@/lib/phone';

const CHAT_988 = 'https://988lifeline.org/chat/';

// A computer has no dialer, so a tel:/sms: link has nowhere to go. The tap panel
// explains that, but it only appears if the tap is caught — so the same answer
// sits here on the page. It leads with the chat, because a chat is the one route
// that needs no account, no phone and no explaining: nothing to set up before
// reaching out. Only shown on a computer: a phone can just dial.
export default function ComputerCallingHelp() {
  if (!isComputer()) return null;

  return (
    <Card className="border border-border bg-card shadow-sm mb-6">
      <CardContent className="p-4">
        <p className="text-sm font-semibold text-foreground">On a computer? Here's the easy way.</p>

        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Chat is the quickest from here — you type instead of talking, and a real person answers. Nothing to set
          up, no phone needed.
        </p>
        <a
          href={CHAT_988}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground p-3 font-bold hover:opacity-90 active:scale-[0.98] transition-transform"
        >
          <MessageSquare className="w-4 h-4" /> Chat with 988 now
        </a>

        <div className="mt-3 space-y-1.5 text-xs text-muted-foreground leading-relaxed">
          <p>
            <span className="font-semibold text-foreground">Rather talk out loud?</span> Full numbers like
            1-800-662-4357 can be dialled from this browser with Google Voice. Copy the number from the line you
            want, open it below, and paste it in.
          </p>
          <p>
            <span className="font-semibold text-foreground">911, 988 and text codes can't be dialled from a
            computer</span> — they're short codes. On a phone they work straight away, and 911 works even with no
            plan or SIM card. With no phone, ask someone nearby to call for you.
          </p>
        </div>

        <div className="mt-3">
          {BROWSER_CALL_SERVICES.map((service) => (
            <a
              key={service.id}
              href={service.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/40 text-primary text-xs font-semibold hover:bg-primary/10 transition-colors"
            >
              <ExternalLink className="w-3 h-3" /> Call with {service.name}
            </a>
          ))}
          <p className="text-[11px] text-muted-foreground mt-1.5">{BROWSER_CALL_SERVICES[0]?.note}</p>
        </div>

        <p className="text-xs text-muted-foreground mt-3 italic leading-relaxed">
          You don't need the right words, and you don't have to explain everything. It's free, it's private, and
          you can stay anonymous.
        </p>
      </CardContent>
    </Card>
  );
}