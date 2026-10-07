import { Monitor, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { BROWSER_CALL_SERVICES } from '@/lib/crisisLines';

// A computer has no dialer, so a tel:/sms: link has nowhere to go. The tap panel
// explains that, but it only appears if the tap is caught — so the same answer
// sits here on the page, in plain sight, for anyone reaching for help on a laptop
// or school Chromebook.
export default function ComputerCallingHelp() {
  return (
    <Card className="border border-border bg-card shadow-sm mb-6">
      <CardContent className="p-4">
        <p className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Monitor className="w-4 h-4 text-primary" /> On a computer right now?
        </p>
        <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground leading-relaxed">
          <li>
            <span className="font-semibold text-foreground">Chat — works right here.</span> Lines with a
            "Chat online" button open in your browser, no phone needed. 988 and The Trevor Project answer any hour.
          </li>
          <li>
            <span className="font-semibold text-foreground">Talking out loud.</span> Full numbers like
            1-800-662-4357 can be dialled from your browser through a free calling service — copy the number from
            the line you want, then open one below.
          </li>
          <li>
            <span className="font-semibold text-foreground">911, 988 and text codes can't be dialled from a
            computer.</span> They're short codes. For those, use any phone — 911 works even with no plan or SIM
            card — or ask someone nearby to call for you.
          </li>
        </ul>
        <div className="flex gap-2 flex-wrap mt-3">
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
        </div>
      </CardContent>
    </Card>
  );
}