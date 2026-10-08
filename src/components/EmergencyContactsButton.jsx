import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone } from 'lucide-react';
import { subscribeSwipeLock } from '@/lib/swipeLock';
import EmergencyContactsPopup from '@/components/EmergencyContactsPopup';

// Sits directly above "Get Help" and matches it — same red pill, same border,
// same hiding rules (hidden on Crisis Support, hidden while a fullscreen modal
// is open) — but opens the people you saved instead of the crisis line. The
// phone jiggles a little, like it's ringing.
export default function EmergencyContactsButton({ hidden = false }) {
  const [open, setOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  useEffect(() => subscribeSwipeLock(setModalOpen), []);

  return (
    <>
      {!hidden && !modalOpen && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Emergency contacts — reach someone you trust"
          className="fixed right-3 z-40 flex items-center gap-1.5 md:gap-2 rounded-full bg-rose-500/95 dark:bg-rose-600/90 backdrop-blur border-2 border-white/40 shadow-2xl px-4 py-2.5 md:px-5 md:py-3 active:scale-95 transition-transform hover:scale-105 bottom-[calc(150px_+_env(safe-area-inset-bottom))] md:bottom-[calc(168px_+_env(safe-area-inset-bottom))]"
        >
          <motion.div
            animate={{ rotate: [0, -14, 11, -8, 6, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
          >
            <Phone className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </motion.div>
          <span className="text-sm md:text-base font-black text-white tracking-tight">Contacts</span>
        </button>
      )}

      <EmergencyContactsPopup open={open} onOpenChange={setOpen} />
    </>
  );
}