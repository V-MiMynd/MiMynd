import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Copy, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { copyText } from '@/lib/phone';
import { lockSwipe } from '@/lib/swipeLock';

// Shown when a crisis number is tapped on a computer. A desktop browser has
// nowhere to send a tel: or sms: link, so rather than a tap that quietly does
// nothing, the number is copied for them and — where the line offers one — the
// online chat is one button away.
export default function CrisisReachDialog({ line, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => { setCopied(false); }, [line]);
  useEffect(() => {
    if (line) return lockSwipe();
  }, [line]);

  if (!line) return null;
  const isText = line.kind === 'sms';
  const copy = async () => setCopied(await copyText(line.display));

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-left">
            <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0" />
            Reach {line.name} from here
          </DialogTitle>
          <DialogDescription className="text-left">
            You're on a computer, so this page can't call or text for you. Here's how to reach them right now.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl border border-border bg-muted/40 p-4 text-center">
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wide">
            {isText ? 'Send this text' : 'Call this number'}
          </p>
          <p className="text-4xl font-black text-foreground tracking-tight mt-1">{line.display}</p>
          {isText && line.smsInstruction && (
            <p className="text-xs text-muted-foreground mt-1.5">
              From your phone: <span className="font-bold text-foreground">{line.smsInstruction}</span>
            </p>
          )}
          <Button onClick={copy} className="mt-3 rounded-xl font-bold">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Number copied' : 'Copy number'}
          </Button>
        </div>

        {line.web && (
          <a
            href={line.web}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground p-3 font-bold hover:opacity-90 active:scale-[0.98] transition-transform"
          >
            <ExternalLink className="w-4 h-4" /> {line.webLabel || 'Chat online'}
          </a>
        )}

        <p className="text-xs text-muted-foreground leading-relaxed">{line.desktopNote}</p>
      </DialogContent>
    </Dialog>
  );
}