import { Phone, MessageSquare, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import WinEmoji from '@/components/WinEmoji';

// One crisis line: what it is for, its number, and every way of reaching it. The
// call and text buttons are ordinary tel:/sms: links — a phone hands them
// straight to the dialer, and on a computer CrisisDialGuard catches the tap and
// opens the panel that reaches the line from there instead.
export default function CrisisLineCard({ line, highlighted = false }) {
  return (
    <Card className="border border-border bg-card shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <WinEmoji emoji={line.emoji} size={26} className="flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground flex items-center gap-2 flex-wrap">
              {line.name}
              {highlighted && (
                <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-primary/15 text-primary">
                  Suggested for you
                </span>
              )}
            </p>
            <p className="text-xs text-muted-foreground">{line.purpose}</p>
            <p className="text-xs text-muted-foreground/80 mb-2">{line.detail}</p>
            <div className="flex gap-2 flex-wrap">
              {line.telHref && (
                <a href={line.telHref} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity">
                  <Phone className="w-3 h-3" /> Call
                </a>
              )}
              {line.textHref && (
                <a href={line.textHref} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-muted text-muted-foreground text-xs font-semibold hover:bg-muted/80 transition-colors">
                  <MessageSquare className="w-3 h-3" /> Text
                </a>
              )}
              {line.web && (
                <a href={line.web} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-primary/40 text-primary text-xs font-semibold hover:bg-primary/10 transition-colors">
                  <ExternalLink className="w-3 h-3" /> {line.webLabel || 'Chat online'}
                </a>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}