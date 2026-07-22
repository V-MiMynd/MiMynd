import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, Phone, MessageSquare, Heart, BookOpen, Users } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';

const CRISIS_RESOURCES = [
  { name: '988 Suicide & Crisis Lifeline', detail: 'Call or text 988 — 24/7', action: 'tel:988', emoji: '📞' },
  { name: 'Crisis Text Line', detail: 'Text HELLO to 741741', action: 'sms:741741', emoji: '💬' },
  { name: 'Teen Line', detail: 'Text TEEN to 839863 (6–9pm PT)', action: 'sms:839863', emoji: '🌙' },
  { name: 'Trevor Project (LGBTQ+)', detail: 'Text START to 678-678', action: 'sms:678-678', emoji: '🌈' },
];

const EXTERNAL_RESOURCES = [
  { name: 'School Counselor', detail: 'Your first stop for in-person support. Free, confidential, and familiar with your situation.', emoji: '🏫' },
  { name: 'Licensed Therapist', detail: 'For longer-term support. Many offer sliding-scale fees and telehealth options.', emoji: '🧠' },
  { name: 'Psychology Today Finder', detail: 'Find a therapist near you filtered by age, issue, and cost.', emoji: '🔍', link: 'https://www.psychologytoday.com/us/therapists' },
  { name: '7 Cups', detail: 'Free emotional support from trained listeners. Anonymous and available now.', emoji: '👂', link: 'https://www.7cups.com' },
  { name: 'Teen Mental Health', detail: 'Educational resources about mental health written for teens.', emoji: '📚', link: 'https://teenmentalhealth.org' },
];

const SELF_HELP = [
  { emoji: '✍️', title: 'Journal your thoughts', detail: 'Writing helps untangle feelings — even a few sentences counts.', tab: 'journal' },
  { emoji: '🧘', title: 'Try a coping tool', detail: 'Breathing, grounding, and movement exercises can shift how you feel.', tab: 'coping' },
  { emoji: '📊', title: "Track what's going on", detail: 'Logging mood and stress over time helps you understand your own patterns.', tab: 'tracker' },
];

export default function TextTherapist() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-rose-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Support</h1>
          <p className="text-slate-500 mt-1 text-sm">You don't have to figure this out alone.</p>
        </motion.div>

        {/* Crisis Resources */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
          <Card className="border-0 shadow-md bg-primary">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Phone className="w-4 h-4 text-primary-foreground" />
                <h2 className="text-sm font-bold text-primary-foreground">In crisis or need urgent help?</h2>
              </div>
              <div className="space-y-2">
                {CRISIS_RESOURCES.map(r => (
                  <a key={r.name} href={r.action} className="flex items-center gap-3 bg-white/15 hover:bg-white/25 rounded-xl p-3 transition-all">
                    <WinEmoji emoji={r.emoji} size={20} className="inline-block align-middle flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-white">{r.name}</p>
                      <p className="text-xs text-white/80">{r.detail}</p>
                    </div>
                  </a>
                ))}
              </div>
              <p className="text-xs text-white/60 mt-3 text-center">These are free, confidential, and available 24/7</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Self-help inside the app */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-6">
          <h2 className="text-sm font-semibold text-slate-600 mb-2 flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-400" />
            Start with what's inside the app
          </h2>
          <div className="space-y-2">
            {SELF_HELP.map(item => (
              <Card key={item.title} className="border-0 shadow-sm bg-white/80">
                <CardContent className="p-4 flex items-center gap-3">
                  <WinEmoji emoji={item.emoji} size={24} className="inline-block align-middle flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.detail}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* External professional support */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-6">
          <h2 className="text-sm font-semibold text-slate-600 mb-2 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            External support options
          </h2>
          <p className="text-xs text-slate-400 mb-3">These are outside FlockMind — we're sharing them as helpful starting points, not as recommendations.</p>
          <div className="space-y-2">
            {EXTERNAL_RESOURCES.map(r => (
              <Card key={r.name} className="border-0 shadow-sm bg-white/80">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <WinEmoji emoji={r.emoji} size={20} className="inline-block align-middle flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800">{r.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{r.detail}</p>
                    </div>
                    {r.link && (
                      <a href={r.link} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-600 mt-0.5">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Reminder */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="border-0 shadow-sm bg-gradient-to-r from-violet-50 to-blue-50">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-slate-600 italic leading-relaxed">
                "Asking for support isn't weakness — it's one of the most mature things you can do."
              </p>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </div>
  );
}