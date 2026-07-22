import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Phone, MessageSquare, LifeBuoy, AlertTriangle, Heart, ArrowRight } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';

const HOTLINES = [
  { name: '988 Suicide & Crisis Lifeline', detail: 'Call or text 988 — 24/7, free, confidential', call: 'tel:988', text: 'sms:988', emoji: '📞' },
  { name: 'Crisis Text Line', detail: 'Text HELLO to 741741', text: 'sms:741741?body=HELLO', emoji: '💬' },
  { name: 'Trevor Project (LGBTQ+)', detail: 'Text START to 678-678 — 24/7', call: 'tel:1-866-488-7386', text: 'sms:678-678?body=START', emoji: '🌈' },
  { name: 'Teen Line', detail: 'Text TEEN to 839863 (6–10pm PT)', text: 'sms:839863?body=TEEN', emoji: '🌙' },
  { name: 'Veterans Crisis Line', detail: 'Call 988 then press 1, or text 838255', call: 'tel:988', text: 'sms:838255', emoji: '🎖️' },
  { name: 'SAMHSA Helpline', detail: '1-800-662-4357 — treatment referral, 24/7', call: 'tel:1-800-662-4357', emoji: '🧑‍⚕️' },
  { name: 'NEDA Helpline (eating concerns)', detail: 'Text "NEDA" to 741741', text: 'sms:741741?body=NEDA', emoji: '🍽️' },
];

const QUICK_TOOLS = [
  { id: 'box-breathing', label: 'Box Breathing', emoji: '🌬️' },
  { id: '5-4-3-2-1-grounding', label: '5-4-3-2-1 Grounding', emoji: '🧠' },
  { id: 'progressive-relaxation', label: 'Muscle Relaxation', emoji: '💪' },
];

export default function CrisisSupport() {
  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-6 pb-24">

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-3">
            <LifeBuoy className="w-7 h-7 text-red-600" />
          </div>
          <h1 className="text-2xl font-black text-red-800">Crisis Support</h1>
          <p className="text-slate-500 mt-1 text-sm">
            If you're in immediate danger, call{' '}
            <a href="tel:911" className="font-bold text-red-600">911</a>. You are not alone.
          </p>
        </motion.div>

        {/* Immediate Emergency */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Card className="border-2 border-red-400 bg-red-600 text-white shadow-lg">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5" />
                <h2 className="font-bold">In danger right now?</h2>
              </div>
              <p className="text-white/90 text-sm mb-3">If you or someone else is in immediate physical danger, call emergency services now.</p>
              <a href="tel:911" className="flex items-center justify-center gap-2 bg-white text-red-700 rounded-xl p-3 font-bold hover:bg-red-50 transition-colors">
                <Phone className="w-5 h-5" /> Call 911 now
              </a>
            </CardContent>
          </Card>
        </motion.div>

        {/* Hotlines */}
        <h2 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2"><Phone className="w-4 h-4 text-red-500" /> Crisis hotlines &amp; text lines</h2>
        <div className="grid gap-2 mb-6">
          {HOTLINES.map((h, i) => (
            <motion.div key={h.name} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
              <Card className="border border-red-200 bg-white shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <WinEmoji emoji={h.emoji} size={26} className="flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800">{h.name}</p>
                      <p className="text-xs text-slate-500 mb-2">{h.detail}</p>
                      <div className="flex gap-2 flex-wrap">
                        {h.call && (
                          <a href={h.call} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors">
                            <Phone className="w-3 h-3" /> Call
                          </a>
                        )}
                        {h.text && (
                          <a href={h.text} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors">
                            <MessageSquare className="w-3 h-3" /> Text
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick coping */}
        <h2 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2"><Heart className="w-4 h-4 text-rose-500" /> Quick coping tools</h2>
        <div className="grid grid-cols-3 gap-2 mb-6">
          {QUICK_TOOLS.map(t => (
            <Link key={t.id} to={`${createPageUrl('CopingMechanisms')}?tool=${t.id}`} className="flex flex-col items-center gap-1 p-3 bg-white border border-slate-200 rounded-xl text-center hover:border-red-300 hover:bg-red-50 transition-colors">
              <WinEmoji emoji={t.emoji} size={26} />
              <span className="text-xs font-semibold text-slate-700 leading-tight">{t.label}</span>
            </Link>
          ))}
        </div>

        {/* Talk to someone / in-app support */}
        <h2 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2"><MessageSquare className="w-4 h-4 text-indigo-500" /> Talk to someone</h2>
        <Link to={createPageUrl('Support')} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors mb-6">
          <div>
            <p className="text-sm font-semibold text-slate-800">Support &amp; resources</p>
            <p className="text-xs text-slate-500">More ways to reach out — school counselor, therapists, apps.</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
        </Link>

        {/* Affirmation */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-red-50 to-pink-50">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-slate-600 italic leading-relaxed">
              "You don't have to be strong right now. You just have to be here. Reach out — people want to help."
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}