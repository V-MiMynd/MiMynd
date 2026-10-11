import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { subscribeSwipeLock } from '@/lib/swipeLock';

// Persistent, low-key reassurance that support is always one tap away.
// Rendered in the Layout so it sits above the bottom nav on every page —
// universal but never loud. Hidden on the Crisis Support page itself, and
// hidden while a fullscreen modal (e.g. the daily tracker) is open so it
// never covers the submit button on a phone.
export default function HelpAlwaysHere({ hidden = false }) {
  const [modalOpen, setModalOpen] = useState(false);
  useEffect(() => subscribeSwipeLock(setModalOpen), []);

  if (hidden || modalOpen) return null;
  return (
    <Link
      to="/CrisisSupport"
      aria-label="Help is always here — crisis support"
      className="fixed right-3 z-40 flex items-center gap-2 md:gap-2.5 rounded-full bg-rose-500/95 dark:bg-rose-600/90 backdrop-blur border-2 border-white/40 shadow-2xl px-6 py-3 md:px-7 md:py-3.5 active:scale-95 transition-transform hover:scale-105 bottom-[calc(96px_+_env(safe-area-inset-bottom))] md:bottom-[calc(108px_+_env(safe-area-inset-bottom))]"
    >
      <motion.div
        animate={{ scale: [1, 1.18, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Heart className="w-6 h-6 md:w-7 md:h-7 text-white fill-white" />
      </motion.div>
      <span className="text-base md:text-lg font-black text-white tracking-tight">Get Help</span>
    </Link>
  );
}