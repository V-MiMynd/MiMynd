import { motion } from 'framer-motion';
import { Phone, AlertTriangle } from 'lucide-react';
import CrisisLineButton from '@/components/CrisisLineButton';
import { EMERGENCY_911, HOTLINES } from '@/lib/crisisLines';
import { ADULT_APPS } from '@/lib/altSupport';

const LINES = [EMERGENCY_911, ...HOTLINES.filter((l) => ['988', 'crisis-text-line', 'samhsa'].includes(l.id))];

// Shown when the age gate works out that someone is past their teens. MiMynd is
// designed for 13–17 year olds, so they can't come in — but they leave with
// crisis lines that work and apps that do fit them, and nothing they typed on
// this screen is saved anywhere.
export default function AgeGateAdultNotice() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div>
        <p className="font-bold text-foreground text-sm">MiMynd is built for teenagers</p>
        <p className="text-sm text-muted-foreground mt-2">
          Everything here was designed with, and for, 13 to 17 year olds — so it isn't the right fit for you.
          Nothing you typed on this screen has been saved.
        </p>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
          <Phone className="w-3.5 h-3.5 text-primary" /> If you need to talk to someone
        </p>
        <div className="grid gap-2">
          {LINES.map((l) => (
            <CrisisLineButton key={l.id} line={l} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2 flex gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-destructive flex-shrink-0 mt-0.5" />
          <span>In immediate danger? Call 911 — it works from any phone, even one with no plan or SIM card.</span>
        </p>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Apps made for adults</p>
        <ul className="space-y-2">
          {ADULT_APPS.map((a) => (
            <li key={a.name} className="rounded-xl border border-border bg-muted/40 px-3 py-2">
              <p className="text-sm font-semibold text-foreground">{a.name}</p>
              <p className="text-xs text-muted-foreground">{a.what}</p>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}