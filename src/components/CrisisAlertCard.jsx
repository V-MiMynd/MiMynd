import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Phone, MessageSquare, Heart, X } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';

const QUICK_TOOLS = [
  { id: 'box-breathing', label: 'Box Breathing', emoji: '🌬️' },
  { id: '5-4-3-2-1-grounding', label: '5-4-3-2-1 Grounding', emoji: '🧠' },
  { id: 'progressive-relaxation', label: 'Muscle Relaxation', emoji: '💪' },
];

export default function CrisisAlertCard({ onDismiss, animate = true }) {
  const card = (
    <Card className="border-2 border-red-300 bg-red-50 shadow-lg overflow-hidden">
      <div className="h-1.5 bg-red-500" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-600 flex-shrink-0" />
            <h3 className="font-bold text-red-800">You deserve support right now</h3>
          </div>
          {onDismiss && (
            <button onClick={onDismiss} className="text-red-400 hover:text-red-600 flex-shrink-0" aria-label="Dismiss">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="text-sm text-red-700 mb-3">Something you wrote sounds really heavy. Please reach out — free, confidential help is available 24/7.</p>

        <div className="grid gap-2 mb-3">
          <a href="tel:988" className="flex items-center gap-2 p-2.5 bg-white rounded-xl text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors">
            <Phone className="w-4 h-4" /> Call 988 — Suicide & Crisis Lifeline
          </a>
          <a href="sms:988" className="flex items-center gap-2 p-2.5 bg-white rounded-xl text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors">
            <MessageSquare className="w-4 h-4" /> Text 988
          </a>
          <a href="sms:741741?body=HELLO" className="flex items-center gap-2 p-2.5 bg-white rounded-xl text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors">
            <MessageSquare className="w-4 h-4" /> Text 741741 — Crisis Text Line
          </a>
        </div>

        <Link to={createPageUrl('CrisisSupport')} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors w-fit">
          <Heart className="w-4 h-4" /> Talk to someone
        </Link>

        <p className="text-xs font-semibold text-red-700 mt-4 mb-1.5">Quick coping tools</p>
        <div className="grid grid-cols-3 gap-2">
          {QUICK_TOOLS.map(t => (
            <Link key={t.id} to={`${createPageUrl('CopingMechanisms')}?tool=${t.id}`} className="flex flex-col items-center gap-1 p-2 bg-white rounded-xl text-center hover:bg-red-100 transition-colors">
              <WinEmoji emoji={t.emoji} size={22} />
              <span className="text-xs font-semibold text-red-700 leading-tight">{t.label}</span>
            </Link>
          ))}
        </div>

        <p className="text-xs text-red-600 mt-3">If you're in immediate danger, call 911. You don't have to go through this alone.</p>
      </CardContent>
    </Card>
  );

  if (!animate) return <div className="mb-4">{card}</div>;
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
      {card}
    </motion.div>
  );
}