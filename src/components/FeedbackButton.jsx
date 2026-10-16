import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import { subscribeSwipeLock } from '@/lib/swipeLock';

// Sits in the same right-hand stack as "Get Help" and "Contacts", on top of the
// Contacts button, wearing green so it reads as its own thing rather than as a
// third crisis button. Hides itself on the pages where it makes no sense and
// while a fullscreen modal is open, exactly like the two below it.
export default function FeedbackButton({ hidden = false }) {
  const [modalOpen, setModalOpen] = useState(false);
  useEffect(() => subscribeSwipeLock(setModalOpen), []);

  if (hidden || modalOpen) return null;
  return (
    <Link
      to="/FeedbackImpact"
      aria-label="Feedback and Impact — tell us what is helping"
      className="fixed right-3 z-40 flex items-center gap-1.5 md:gap-2 rounded-full bg-emerald-700/95 dark:bg-emerald-800/90 backdrop-blur border-2 border-white/40 shadow-2xl px-4 py-2.5 md:px-5 md:py-3 active:scale-95 transition-transform hover:scale-105 bottom-[calc(204px_+_env(safe-area-inset-bottom))] md:bottom-[calc(228px_+_env(safe-area-inset-bottom))]"
    >
      <motion.div
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <MessageSquare className="w-5 h-5 md:w-6 md:h-6 text-white" />
      </motion.div>
      <span className="text-sm md:text-base font-black text-white tracking-tight">Feedback</span>
    </Link>
  );
}