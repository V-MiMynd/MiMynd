import React, { useState, useEffect } from 'react';
import useDailyReminder from '@/hooks/useDailyReminder';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Heart, Brain, Edit3, AlertCircle, Phone, Leaf } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import WeeklyChallenges from '@/components/WeeklyChallenges';
import BurnoutWarningCard from '@/components/BurnoutWarningCard';
import TinyWins from '@/components/TinyWins';
import SchoolEventMode from '@/components/SchoolEventMode';
import RecoveryScore from '@/components/RecoveryScore';
import WeeklySummary from '@/components/WeeklySummary';
import StressedCopingHighlight from '@/components/StressedCopingHighlight';

const quotes = [
  "You are braver than you believe, stronger than you seem, and smarter than you think.",
  "Progress, not perfection.",
  "It's okay to not be okay.",
  "Your mental health is a priority, not a luxury.",
  "Small steps forward are still steps forward.",
  "Healing is not linear.",
  "Be patient with yourself. Nothing blooms all year.",
  "You are worthy of rest.",
  "One day at a time.",
  "Asking for help is a sign of strength.",
  "You've survived 100% of your bad days so far.",
  "Feelings are visitors — let them come and go.",
  "You don't have to earn rest.",
  "Breathe. You've got this.",
  "Every storm runs out of rain.",
  "You are not your thoughts.",
  "Rest is productive.",
  "You are doing better than you think.",
  "Your feelings are valid, always.",
  "Growth often feels uncomfortable — that means it's working.",
  "You matter more than your productivity.",
  "There is strength in vulnerability.",
  "Take up space. You deserve to be here.",
  "It's okay to set boundaries — that's self-respect.",
];

const BreathingBird = () => {
  const [phase, setPhase] = useState('inhale');
  const [colors, setColors] = useState({ c1: '#7dd3fc', c2: '#93c5fd', c3: '#a78bfa' });

  useEffect(() => {
    const updateColors = () => {
      const style = getComputedStyle(document.documentElement);
      const primary = style.getPropertyValue('--primary').trim();
      const accent = style.getPropertyValue('--accent').trim();
      const secondary = style.getPropertyValue('--secondary').trim();
      if (primary) {
        setColors({
          c1: `hsl(${secondary || primary})`,
          c2: `hsl(${primary})`,
          c3: `hsl(${accent || primary})`,
        });
      }
    };
    updateColors();
    const observer = new MutationObserver(updateColors);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const cycle = () => {
      setPhase('inhale');
      setTimeout(() => setPhase('hold'), 4000);
      setTimeout(() => setPhase('exhale'), 11000);
      setTimeout(() => setPhase('inhale'), 19000);
    };
    cycle();
    const interval = setInterval(cycle, 19000);
    return () => clearInterval(interval);
  }, []);

  const getScale = () => (phase === 'exhale' ? 0.8 : 1.3);
  const getInstruction = () => phase === 'inhale' ? 'Breathe In' : phase === 'hold' ? 'Hold' : 'Breathe Out';

  return (
    <div className="relative h-44 flex flex-col items-center justify-center">
      <motion.div
        animate={{ scale: getScale(), opacity: [0.6, 1, 0.6] }}
        transition={{ duration: phase === 'inhale' ? 4 : phase === 'hold' ? 7 : 8, ease: "easeInOut" }}
        className="relative"
      >
        <svg width="100" height="100" viewBox="0 0 100 100" className="filter drop-shadow-lg">
          <path d="M50 20 Q30 35 30 50 Q30 70 50 85 Q70 70 70 50 Q70 35 50 20 Z" fill="url(#birdGradient)" opacity="0.9" />
          <defs>
            <linearGradient id="birdGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.c1} />
              <stop offset="50%" stopColor={colors.c2} />
              <stop offset="100%" stopColor={colors.c3} />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>
      <motion.p key={phase} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-sm font-semibold text-slate-500 mt-3">
        {getInstruction()}
      </motion.p>
    </div>
  );
};

export default function Home() {
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * quotes.length));

  useEffect(() => {
    const t = setInterval(() => setQuoteIdx(i => (i + 1) % quotes.length), 12000);
    return () => clearInterval(t);
  }, []);

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me(), retry: false });

  const { data: userProfile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      if (!user) return null;
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles.length > 0 ? profiles[0] : null;
    },
    enabled: !!user
  });

  const { data: activityLogs = [] } = useQuery({
    queryKey: ['activityLogs'],
    queryFn: () => base44.entities.ActivityLog.filter({ created_by: user.email }),
    enabled: !!user
  });

  const { data: dailyTrackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.list('-date', 30),
    enabled: !!user
  });

  const { data: sleepLogs = [] } = useQuery({
    queryKey: ['sleepLogs'],
    queryFn: () => base44.entities.SleepLog.list('-date', 30),
    enabled: !!user
  });

  const { data: toolRatings = [] } = useQuery({
    queryKey: ['copingToolRatings'],
    queryFn: () => base44.entities.CopingToolRating.filter({ created_by: user.email }),
    enabled: !!user
  });

  const { data: journals = [] } = useQuery({
    queryKey: ['journalEntries'],
    queryFn: () => base44.entities.JournalEntry.list('-created_date', 10),
    enabled: !!user
  });

  const { data: moodEntries = [] } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-created_date', 30),
    enabled: !!user
  });

  const { data: todayTracker } = useQuery({
    queryKey: ['todayTracker'],
    queryFn: async () => {
      const trackers = await base44.entities.DailyTracker.filter({ date: new Date().toISOString().split('T')[0] });
      return trackers.length > 0 ? trackers[0] : null;
    },
    enabled: !!user
  });

  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  threeDaysAgo.setHours(0, 0, 0, 0);
  const recentTrackers = dailyTrackers.filter(t => t.date && new Date(t.date + 'T00:00:00') >= threeDaysAgo);

  const quickButtons = [
    { label: 'Daily Tracker', icon: Edit3, page: 'Feelings', colorClass: 'bg-primary text-primary-foreground' },
    { label: 'Journal', icon: Edit3, page: 'Feelings', colorClass: 'bg-secondary text-secondary-foreground' },
    { label: 'Coping Tools', icon: Brain, page: 'CopingMechanisms', colorClass: 'bg-accent text-accent-foreground' },
    { label: 'Support', icon: MessageSquare, page: 'TextTherapist', colorClass: 'bg-secondary text-secondary-foreground' },
  ];

  useDailyReminder({
    enabled: userProfile?.notification_consent !== false && !!user,
    notifHour: userProfile?.notification_hour ?? 20,
    trackerDone: !!todayTracker,
    userName: userProfile?.username || user?.full_name || 'there',
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-violet-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">

        {/* Breathing Bird */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="mb-6">
          <Card className="border-0 shadow-md bg-gradient-to-br from-white/80 to-white/60 backdrop-blur">
            <CardContent className="p-4"><BreathingBird /></CardContent>
          </Card>
        </motion.div>

        {/* Daily Check-in */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-4">
          <Link to={createPageUrl('Feelings')}>
            <Card className={`border-0 shadow-md cursor-pointer transition-all ${todayTracker ? 'bg-gradient-to-r from-emerald-50 to-teal-50 hover:shadow-lg' : 'bg-primary hover:shadow-xl'}`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className={todayTracker ? 'text-emerald-900' : 'text-white'}>
                    <h3 className="font-bold text-lg mb-1">{todayTracker ? '✓ Today\'s Check-in Done' : '🌅 Daily Check-in'}</h3>
                    <p className="text-sm opacity-90">{todayTracker ? 'Nice. View your insights →' : 'Mood, sleep & more — takes 2 mins'}</p>
                  </div>
                  <Heart className={`w-8 h-8 ${todayTracker ? 'text-emerald-600' : 'text-white'}`} />
                </div>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        {/* Stressed Coping Highlight — shown when latest check-in is high-stress */}
        {moodEntries.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="mb-4">
            <StressedCopingHighlight moodEntries={moodEntries} />
          </motion.div>
        )}

        {/* School Event Mode */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-4">
          <SchoolEventMode />
        </motion.div>

        {/* Weekly Summary */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="mb-4">
          <WeeklySummary moodEntries={moodEntries} trackers={dailyTrackers} />
        </motion.div>

        {/* Recovery Score */}
        {dailyTrackers.length >= 3 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mb-4">
            <RecoveryScore trackers={dailyTrackers} journals={journals} />
          </motion.div>
        )}

        {/* Burnout Warning */}
        {recentTrackers.length >= 3 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-4">
            <BurnoutWarningCard trackers={dailyTrackers} />
          </motion.div>
        )}

        {/* Tiny Wins */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mb-4">
          <TinyWins />
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-4">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickButtons.map((btn, index) => {
              const BtnIcon = btn.icon;
              return (
                <motion.div key={btn.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.42 + index * 0.05 }}>
                  <Link to={createPageUrl(btn.page)}>
                    <Card className={`border-0 shadow-sm hover:shadow-md transition-all cursor-pointer ${btn.colorClass} group`}>
                      <CardContent className="p-4 text-center">
                        <BtnIcon className="w-7 h-7 mx-auto mb-2 group-hover:scale-110 transition-transform opacity-80" />
                        <p className="text-sm font-semibold">{btn.label}</p>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Weekly Challenges (minimal — kept as optional engagement) */}
        {user && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mb-4">
            <WeeklyChallenges activityLogs={activityLogs} toolRatings={toolRatings} sleepLogs={sleepLogs} />
          </motion.div>
        )}


        {/* Streak — minimal, supportive framing */}
        {userProfile && (userProfile.current_streak > 0) && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mb-4">
            <Card className="border-0 shadow-sm bg-white/70 backdrop-blur">
              <CardContent className="p-4 flex items-center gap-3">
                <span className="text-2xl">🔥</span>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{userProfile.current_streak}-day streak</p>
                  <p className="text-xs text-slate-400">You've been showing up. That's enough.</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xs text-slate-400">Best: {userProfile.longest_streak}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Calming Quote */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="mb-4">
          <Card className="border-0 shadow-sm bg-gradient-to-r from-violet-50 to-sky-50">
            <CardContent className="p-5">
              <AnimatePresence mode="wait">
                <motion.p key={quoteIdx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4 }} className="text-center text-slate-600 italic text-sm leading-relaxed">
                  "{quotes[quoteIdx]}"
                </motion.p>
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Leaf Balance & Earn Ways */}
        {userProfile !== undefined && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.68 }} className="mb-4">
            <Link to={createPageUrl('LeafShop')}>
              <Card className="border-0 shadow-sm bg-gradient-to-r from-green-50 to-emerald-50 hover:shadow-md transition-all cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Leaf className="w-5 h-5 text-green-600" />
                      <span className="font-semibold text-green-800 text-sm">Your Leaf Balance</span>
                    </div>
                    <div className="flex items-center gap-1 bg-green-100 rounded-full px-3 py-1">
                      <span className="text-base">🍃</span>
                      <span className="font-bold text-green-700">{userProfile?.leaves ?? 0}</span>
                    </div>
                  </div>
                  <p className="text-xs text-green-700 font-medium mb-2">Ways to earn leaves:</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { label: 'Daily check-in', reward: '+20 🍃' },
                      { label: 'Write a journal', reward: '+15 🍃' },
                      { label: 'Rate a coping tool', reward: '+10 🍃' },
                      { label: 'Log your mood', reward: '+5 🍃' },
                      { label: '7-day streak', reward: '+50 🍃' },
                      { label: 'Complete a challenge', reward: '+30 🍃' },
                    ].map(item => (
                      <div key={item.label} className="flex items-center justify-between bg-white/70 rounded-lg px-2 py-1.5">
                        <span className="text-xs text-slate-600">{item.label}</span>
                        <span className="text-xs font-semibold text-green-600">{item.reward}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-green-600 mt-2 text-center">Tap to visit the shop →</p>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        )}

        {/* Crisis Resources */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <Card className="border-0 shadow-sm bg-primary">
            <CardContent className="p-4">
              <div className="flex items-start gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-primary-foreground flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-primary-foreground text-xs">Need urgent support?</h3>
                  <p className="text-xs text-primary-foreground/80">You're not alone — reach out anytime</p>
                </div>
              </div>
              <div className="space-y-2">
                <a href="tel:988" className="flex items-center justify-between p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all">
                  <span className="text-xs font-medium text-primary-foreground">988 Suicide & Crisis Lifeline</span>
                  <Phone className="w-3 h-3 text-primary-foreground" />
                </a>
                <a href="sms:741741" className="flex items-center justify-between p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all">
                  <span className="text-xs font-medium text-primary-foreground">Text HELLO to 741741</span>
                  <MessageSquare className="w-3 h-3 text-primary-foreground" />
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </div>
  );
}