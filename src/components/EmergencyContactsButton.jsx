import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Phone } from 'lucide-react';
import { subscribeSwipeLock } from '@/lib/swipeLock';

// Sits directly above "Get Help" and mirrors everything it does — same pill, same
// pulse, same hiding rules (hidden on Crisis Support, hidden while a fullscreen
// modal is open) — but takes you to the people you saved instead of the crisis
// line. On Home it scrolls the Emergency Contacts card into view; from any other
// page it opens Home and scrolls to it.
export default function EmergencyContactsButton({ hidden = false }) {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  useEffect(() => subscribeSwipeLock(setModalOpen), []);

  const handleClick = () => {
    const el = document.getElementById('emergency-contacts');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    navigate('/');
    // Home restores its own scroll position on mount, so scroll once that settles.
    [500, 900].forEach((delay) =>
      setTimeout(() => document.getElementById('emergency-contacts')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), delay),
    );
  };

  if (hidden || modalOpen) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Emergency contacts — reach someone you trust"
      className="fixed right-3 z-40 flex items-center gap-2.5 rounded-full bg-primary/95 backdrop-blur border-2 border-white/40 shadow-2xl px-7 py-4 active:scale-95 transition-transform hover:scale-105"
      style={{ bottom: 'calc(184px + env(safe-area-inset-bottom))' }}
    >
      <motion.div
        animate={{ scale: [1, 1.18, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Phone className="w-8 h-8 text-primary-foreground" />
      </motion.div>
      <span className="text-lg font-black text-primary-foreground tracking-tight">My Contacts</span>
    </button>
  );
}