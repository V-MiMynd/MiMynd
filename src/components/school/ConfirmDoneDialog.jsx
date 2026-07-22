import { useState } from 'react';
import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';

// Self-contained reflection prompt used by SchoolModeHub when a student marks
// a wellness task as done. Extracted from SchoolModeHub for clarity.
export default function ConfirmDoneDialog({ item, onConfirm, onCancel }) {
  const [reflection, setReflection] = useState('');
  const canSubmit = reflection.trim().length >= 5;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
        className="w-full max-w-sm bg-card border border-border rounded-3xl p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-center mb-3"><Leaf className="w-7 h-7 text-primary" /></div>
        <p className="font-black text-foreground text-base text-center mb-1">Quick reflection</p>
        <p className="text-muted-foreground text-xs text-center mb-4">
          <span className="font-semibold text-foreground">"{item}"</span>
          <br/>Write one sentence about what you felt or learned.
        </p>
        <textarea
          value={reflection}
          onChange={e => setReflection(e.target.value)}
          placeholder="e.g. I felt calmer after the walk..."
          rows={2}
          className="w-full border border-input bg-background rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary resize-none mb-4"
          autoFocus
        />
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 rounded-2xl border border-border text-sm font-bold text-muted-foreground hover:bg-muted transition-colors">
            Cancel
          </button>
          <button
            onClick={() => canSubmit && onConfirm(reflection.trim())}
            className={`flex-1 py-3 rounded-2xl text-sm font-bold shadow transition-all ${
              canSubmit
                ? 'bg-primary text-primary-foreground hover:opacity-90'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
          >
            Claim
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}