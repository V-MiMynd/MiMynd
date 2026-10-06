import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, AlertTriangle, Heart } from 'lucide-react';
import CrisisLineButton from '@/components/CrisisLineButton';
import WinEmoji from '@/components/WinEmoji';
import { EMERGENCY_911, HOTLINES, KID_LINES } from '@/lib/crisisLines';
import { KID_REASONS } from '@/lib/altSupport';
import { MIN_AGE } from '@/lib/age';

const LIFELINE_988 = HOTLINES.find((l) => l.id === '988');

// Shown when the age gate works out that someone is under 13. Instead of a flat
// no, it asks what they came here for and answers that: the lines that work for
// their age, apps that fit them, and the grown-up to tell. Nothing they tap or
// type here is saved.
export default function AgeGateYoungerHelp() {
  const [reasonId, setReasonId] = useState(null);
  const reason = KID_REASONS.find((r) => r.id === reasonId) || null;

  return (
    <div className="space-y-5">
      <div>
        <p className="font-bold text-foreground text-sm">MiMynd is for ages {MIN_AGE} and up</p>
        <p className="text-sm text-muted-foreground mt-2">
          Thank you for being honest about your age — that matters more than you know. This app is made for
          13 to 17 year olds, so we can't let you in. But the help below is for you, and nothing you choose
          or type here is saved.
        </p>
      </div>

      <div>
        <p className="font-bold text-foreground text-sm mb-2">What were you hoping to use it for?</p>
        <div className="grid gap-2">
          {KID_REASONS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setReasonId(r.id)}
              className={`flex items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-colors ${
                reasonId === r.id ? 'border-primary bg-primary/10' : 'border-border bg-muted/40 hover:bg-muted'
              }`}
            >
              <WinEmoji emoji={r.emoji} size={24} className="flex-shrink-0" />
              <span className="text-sm font-semibold text-foreground">{r.label}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {reason && (
          <motion.div
            key={reason.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="space-y-4"
          >
            <p className="text-sm text-muted-foreground">{reason.reply}</p>

            {reason.apps.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Apps that might help</p>
                <ul className="space-y-2">
                  {reason.apps.map((a) => (
                    <li key={a.name} className="rounded-xl border border-border bg-muted/40 px-3 py-2">
                      <p className="text-sm font-semibold text-foreground">{a.name}</p>
                      <p className="text-xs text-muted-foreground">{a.what}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-primary" /> Someone to talk to, any hour
              </p>
              <div className="grid gap-2">
                {LIFELINE_988 && <CrisisLineButton line={LIFELINE_988} />}
                {KID_LINES.filter((l) => l.id === 'boystown' || (reason.childhelp && l.id === 'childhelp')).map((l) => (
                  <CrisisLineButton key={l.id} line={l} />
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2 flex gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-destructive flex-shrink-0 mt-0.5" />
                <span>
                  If you are in danger right now, call 911. And if you can, tell a grown-up you trust —
                  a parent, carer, or someone at school.
                </span>
              </p>
            </div>

            <p className="text-xs text-muted-foreground flex gap-1.5">
              <Heart className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
              <span>You are not in trouble for being here, and you don't have to sort this out alone.</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {!reason && (
        <p className="text-xs text-muted-foreground flex gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-destructive flex-shrink-0 mt-0.5" />
          <span>
            If you are in danger right now, call 911. In immediate trouble of any kind, call{' '}
            <a href={EMERGENCY_911.telHref || 'tel:911'} className="font-bold text-primary">911</a>.
          </span>
        </p>
      )}
    </div>
  );
}