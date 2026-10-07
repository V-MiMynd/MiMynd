import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Copy, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { copyText } from '@/lib/phone';
import { lockSwipe } from '@/lib/swipeLock';
import { BROWSER_CALL_SERVICES, LIFELINE_CHAT, canDialFromBrowser } from '@/lib/crisisLines';

// Shown when a crisis number is tapped on a computer. A desktop browser has
// nowhere to send a tel: or sms: link, so instead of a tap that quietly does
// nothing, this panel gives a route that works from here: the online chat, or —
// for a line that also answers on a full number — a free call through a browser
// calling service. Short codes (911, 988, 741741) can never be dialled from a
// computer, so the honest answer there is the chat or any phone.
export default function CrisisReachDialog({ line, onClose }) {
  const [copied, setCopied] = useState(false);
  const [copiedDial, setCopiedDial] = useState(false);

  useEffect(() => {
    setCopied(false);
    setCopiedDial(false);
  }, [line]);
  useEffect(() => {
    if (line) return lockSwipe();
  }, [line]);

  if (!line) return null;
  const isText = line.kind === 'sms';
  const dialNumber = canDialFromBrowser(line) ? line.dialFromBrowser : null;
  const copy = async () => setCopied(await copyText(line.display));
  const copyDial = async () => setCopiedDial(await copyText(dialNumber));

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

        {line.purpose && (
          <p className="text-xs text-muted-foreground leading-relaxed -mt-1">{line.purpose}</p>
        )}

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

        {dialNumber ? (
          <div className="rounded-2xl border border-border p-3">
            <p className="text-xs font-bold text-foreground">Call from this computer</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {line.display} is a short code, and computers can't dial those. The same people answer on{' '}
              <span className="font-bold text-foreground">{dialNumber}</span> — copy it, open Google Voice, and paste
              it in. It calls free from this browser, and it needs a free Google account to set up.
            </p>
            <div className="flex gap-2 mt-2.5">
              <Button variant="outline" onClick={copyDial} className="flex-1 rounded-xl text-xs font-bold">
                {copiedDial ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedDial ? 'Copied' : `Copy ${dialNumber}`}
              </Button>
              {BROWSER_CALL_SERVICES.map((service) => (
                <a
                  key={service.id}
                  href={service.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground p-2.5 text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open {service.name}
                </a>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              {line.id === '911'
                ? "911 can't be dialled from a computer — it has no dialer. Use any phone (even one with no plan or SIM card), or ask someone nearby to call for you."
                : `${line.display} is a short code, and computers can't dial short codes. ${line.web ? 'Use the chat above' : 'Use any phone'} — or ask someone nearby to help you call.`}
            </p>
          </div>
        )}

        {isText && !line.web && LIFELINE_CHAT?.web && (
          <div className="rounded-2xl border border-border p-3">
            <p className="text-xs font-bold text-foreground">Texting needs a phone — typing doesn't</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              A counselor types back to you here instead, any hour, free and confidential.
            </p>
            <a
              href={LIFELINE_CHAT.web}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground p-2.5 text-xs font-bold hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="w-3.5 h-3.5" /> {LIFELINE_CHAT.webLabel || 'Chat online'}
            </a>
          </div>
        )}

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