import React from 'react';
import { motion } from 'framer-motion';
import { cn } from "@/lib/utils";

const moods = [
  { value: 'great', emoji: '😊', label: 'Great', color: 'bg-emerald-100 border-emerald-300 text-emerald-700' },
  { value: 'good', emoji: '🙂', label: 'Good', color: 'bg-teal-100 border-teal-300 text-teal-700' },
  { value: 'okay', emoji: '😐', label: 'Okay', color: 'bg-amber-100 border-amber-300 text-amber-700' },
  { value: 'low', emoji: '😔', label: 'Low', color: 'bg-slate-100 border-slate-300 text-slate-700' },
  { value: 'struggling', emoji: '😢', label: 'Struggling', color: 'bg-purple-100 border-purple-300 text-purple-700' },
];

export default function MoodSelector({ selected, onSelect, size = 'default' }) {
  return (
    <div className={cn(
      "flex gap-2 flex-wrap justify-center",
      size === 'small' && "gap-1"
    )}>
      {moods.map((mood) => (
        <motion.button
          key={mood.value}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(mood.value)}
          className={cn(
            "flex flex-col items-center gap-1 rounded-2xl border-2 transition-all",
            size === 'small' ? "p-2 min-w-[60px]" : "p-4 min-w-[80px]",
            selected === mood.value 
              ? `${mood.color} shadow-md` 
              : "bg-white border-slate-200 hover:border-slate-300"
          )}
        >
          <span className={size === 'small' ? "text-xl" : "text-3xl"}>{mood.emoji}</span>
          <span className={cn(
            "font-medium",
            size === 'small' ? "text-xs" : "text-sm"
          )}>{mood.label}</span>
        </motion.button>
      ))}
    </div>
  );
}

export { moods };