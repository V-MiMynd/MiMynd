import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, LifeBuoy, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import usePersistentLowMood from '@/hooks/usePersistentLowMood';

const DISMISS_KEY = 'lowMoodHelpPromptDismissed';

// A gentle, non-intrusive prompt that appears across the app when the user has
// been persistently low for several days. Dismissing it hides it for the rest
// of the day so it never nags. Hidden on Crisis Support (already there).
export default function LowMoodHelpPrompt({ hidden = false }) {
  const { data: isLow } = usePersistentLowMood();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isLow || hidden) return;
    const today = new Date().toISOString().slice(0, 10);
    const dismissed = localStorage.getItem(DISMISS_KEY);
    if (dismissed !== today) {
      // small delay so it doesn't fire the instant a page mounts
      const t = setTimeout(() => setOpen(true), 800);
      return () => clearTimeout(t);
    }
  }, [isLow, hidden]);

  const dismiss = () => {
    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem(DISMISS_KEY, today);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && !hidden && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={dismiss}
          className="fixed inset-0 z-[130] bg-black/50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 16, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-card rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="relative bg-gradient-to-br from-primary to-accent p-6 text-center">
              <button onClick={dismiss} className="absolute top-3 right-3 text-primary-foreground/70 hover:text-primary-foreground">
                <X className="w-5 h-5" />
              </button>
              <motion.div
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-full bg-white/20 mx-auto flex items-center justify-center mb-3"
              >
                <Heart className="w-8 h-8 text-white fill-white" />
              </motion.div>
              <h2 className="text-white font-black text-xl">You don't have to carry this alone</h2>
              <p className="text-white/85 text-sm mt-1">I've noticed things have felt heavy lately. Talking to someone can really help.</p>
            </div>
            <div className="p-5 space-y-3">
              <Button
                onClick={() => { dismiss(); navigate('/CrisisSupport'); }}
                className="w-full rounded-2xl font-bold h-12 text-base"
              >
                <LifeBuoy className="w-5 h-5 mr-2" /> Get Help Now
              </Button>
              <Button onClick={dismiss} variant="outline" className="w-full rounded-2xl h-11">
                Not right now
              </Button>
              <p className="text-center text-[11px] text-muted-foreground pt-1">
                If you're in crisis, call or text <span className="font-bold text-foreground">988</span> (US) anytime.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}