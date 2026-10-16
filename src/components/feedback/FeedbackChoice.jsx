import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

// Pick one answer, or tap the chosen one again to clear it: nothing here is
// required, so every question can be left unanswered.
export default function FeedbackChoice({ options, value, onChange }) {
  return (
    <div className="space-y-2">
      {options.map((option) => {
        const active = value === option.value;
        return (
          <motion.button
            key={option.value}
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => onChange(active ? '' : option.value)}
            aria-pressed={active}
            className={`w-full flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
              active ? 'border-primary bg-primary/10 shadow-sm' : 'border-border bg-background/60 hover:border-primary/50'
            }`}
          >
            {option.emoji && <span className="text-lg leading-none">{option.emoji}</span>}
            <span className={`text-sm font-semibold ${active ? 'text-foreground' : 'text-muted-foreground'}`}>{option.label}</span>
            {active && <Check className="w-4 h-4 ml-auto text-primary" />}
          </motion.button>
        );
      })}
    </div>
  );
}