import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import WinEmoji from '@/components/WinEmoji';

// The calm end state: either the feedback just went off, or it was already
// shared today. Both are a thank you and a way back, never a prompt to send more.
export default function FeedbackDoneCard({ heading, message, note }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-border bg-card p-6 text-center shadow-sm"
    >
      <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
        <WinEmoji emoji="💚" size={30} />
      </div>
      <p className="text-lg font-black text-foreground">{heading}</p>
      <p className="text-sm text-muted-foreground mt-2">{message}</p>
      {note && <p className="text-xs text-muted-foreground mt-3">{note}</p>}
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-sm px-5 py-3 mt-4"
      >
        Back to home
      </Link>
    </motion.div>
  );
}