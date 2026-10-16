import React from 'react';
import { motion } from 'framer-motion';

// Pick as many answers as fit, or none at all.
export default function FeedbackChips({ options, values, onChange }) {
  const toggle = (value) => {
    onChange(values.includes(value) ? values.filter((v) => v !== value) : [...values, value]);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = values.includes(option.value);
        return (
          <motion.button
            key={option.value}
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => toggle(option.value)}
            aria-pressed={active}
            className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
              active
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border bg-background/60 text-muted-foreground hover:border-primary/50'
            }`}
          >
            {option.emoji ? `${option.emoji} ` : ''}
            {option.label}
          </motion.button>
        );
      })}
    </div>
  );
}