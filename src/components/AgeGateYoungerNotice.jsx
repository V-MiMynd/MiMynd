import { motion } from 'framer-motion';
import { Phone, AlertTriangle, Heart, Users } from 'lucide-react';
import CrisisLineButton from '@/components/CrisisLineButton';
import WinEmoji from '@/components/WinEmoji';
import { HOTLINES, KID_LINES } from '@/lib/crisisLines';
import { MIN_AGE } from '@/lib/age';

const LIFELINE_988 = HOTLINES.find((l) => l.id === '988');
const BOYS_TOWN = KID_LINES.find((l) => l.id === 'boystown');

// Shown on the age gate when someone is under 13. They do come in — but only to
// the smaller MiMynd. This says so plainly, hands them the help lines that fit
// their age, and asks them to bring a grown-up along.
export default function AgeGateYoungerNotice() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-foreground">
          <WinEmoji emoji="🌱" size={18} /> You get a smaller MiMynd
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Thanks for being honest about your age. Because you're under {MIN_AGE}, your MiMynd stays simple:
          checking in with how you feel, calm-down tools made for your age, and real help lines. There are no
          chats with strangers here, and no points or games. Nothing you typed on this screen is saved until you
          tap Continue.
        </p>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
          <Phone className="w-3.5 h-3.5 text-primary" /> People you can talk to, any hour
        </p>
        <div className="grid gap-2">
          {LIFELINE_988 && <CrisisLineButton line={LIFELINE_988} />}
          {BOYS_TOWN && <CrisisLineButton line={BOYS_TOWN} />}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-muted/40 p-4">
        <p className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" /> Bring a grown-up with you
        </p>
        <p className="text-xs text-muted-foreground mt-1.5">
          Please read the Privacy Policy and Terms of Use below with a parent or carer, and let them know you're
          using MiMynd. If something feels too heavy to carry, telling a grown-up you trust — at home or at
          school — helps more than anything.
        </p>
      </div>

      <p className="text-xs text-muted-foreground flex gap-1.5">
        <AlertTriangle className="w-3.5 h-3.5 text-destructive flex-shrink-0 mt-0.5" />
        <span>
          If you are in danger right now, call{' '}
          <a href="tel:911" className="font-bold text-primary">911</a> — it works from any phone, even one with no
          plan or SIM card.
        </span>
      </p>

      <p className="text-xs text-muted-foreground flex gap-1.5">
        <Heart className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
        <span>You are not in trouble for being here, and you don't have to sort anything out alone.</span>
      </p>
    </motion.div>
  );
}