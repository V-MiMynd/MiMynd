import React from 'react';
import { motion } from 'framer-motion';
import { cn } from "@/lib/utils";
import { SmilePlus, Smile, Meh, Frown, CloudRain } from 'lucide-react';

const moods = [
  { value: 'great', emoji: '😊', Icon: SmilePlus, label: 'Great', iconColor: 'text-emerald-500', color: 'bg-emerald-100 border-emerald-300 text-emerald-700' },
  { value: 'good', emoji: '🙂', Icon: Smile, label: 'Good', iconColor: 'text-teal-500', color: 'bg-teal-100 border-teal-300 text-teal-700' },
  { value: 'okay', emoji: '😐', Icon: Meh, label: 'Okay', iconColor: 'text-amber-500', color: 'bg-amber-100 border-amber-300 text-amber-700' },
  { value: 'low', emoji: '😔', Icon: Frown, label: 'Low', iconColor: 'text-slate-500', color: 'bg-slate-100 border-slate-300 text-slate-700' },
  { value: 'struggling', emoji: '😢', Icon: CloudRain, label: 'Struggling', iconColor: 'text-purple-500', color: 'bg-purple-100 border-purple-300 text-purple-700' },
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
          <mood.Icon className={cn(size === 'small' ? "w-6 h-6" : "w-8 h-8", mood.iconColor)} />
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