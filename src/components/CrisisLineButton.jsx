import { Phone, MessageSquare, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import WinEmoji from '@/components/WinEmoji';

// One crisis line, laid out the way the Crisis Support page does it: call, text,
// and — where the organisation offers one — a chat that opens in the browser.
// On a computer the app-wide dial guard catches the tel:/sms: taps and offers to
// copy the number or open the chat instead, so nothing here dead-ends.
export default function CrisisLineButton({ line, emoji }) {
  return (
    <Card className="border border-border bg-card shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <WinEmoji emoji={line.emoji || emoji || '📞'} size={24} className="flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">{line.name}</p>
            {line.purpose && <p className="text-xs text-muted-foreground">{line.purpose}</p>}
            <p className="text-xs text-muted-foreground/80 mb-2">{line.detail || line.display}</p>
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