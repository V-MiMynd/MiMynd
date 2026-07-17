import React, { useState, useEffect, useRef } from 'react';
import useDailyReminder from '@/hooks/useDailyReminder';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Heart, Brain, Edit3, AlertCircle, Phone, Leaf, Zap, Sparkles, ChevronRight, Star, Trophy, BookOpen } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import WeeklyChallenges from '@/components/WeeklyChallenges';
import BurnoutWarningCard from '@/components/BurnoutWarningCard';
import TinyWins from '@/components/TinyWins';
import RecoveryScore from '@/components/RecoveryScore';
import WeeklySummary from '@/components/WeeklySummary';
import StressedCopingHighlight from '@/components/StressedCopingHighlight';

const quotes = [
  "You are braver than you believe. 💪",
  "Progress > perfection. Always.",
  "It's okay to not be okay. 🤍",
  "Your mental health is a priority, not a luxury.",
  "Small steps forward are still steps forward.",
  "Healing is not linear.",
  "Nothing blooms all year. Be patient with yourself. 🌱",
  "You are worthy of rest.",
  "One day at a time.",
  "Asking for help is a sign of strength. 💬",
  "You've survived 100% of your bad days so far. 🔥",
  "Feelings are visitors — let them come and go.",
  "You don't have to earn rest.",
  "Every storm runs out of rain. ⛅",
  "You are not your thoughts.",
  "Rest IS productive.",
  "You're doing better than you think.",
  "Your feelings are valid. Always. ✨",
  "Growth feels uncomfortable — that means it's working.",
  "You matter more than your productivity.",
];

// Floating particles that drift around the background
const PARTICLES = ['🌿', '✨', '💜', '🌸', '⭐', '🍃', '💫', '🌟'];

const SLIDE_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  emoji: PARTICLES[i % PARTICLES.length],
  top: 4 + (i * 7) % 92,           // spread vertically 4–96%
  duration: 18 + (i * 3.7) % 22,   // 18–40s
  delay: -(i * 4.1) % 38,          // stagger so they don't all start together
  size: 0.65 + (i % 3) * 0.2,
}));

function FloatingParticles() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {SLIDE_PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          className="absolute select-none"
          style={{ top: `${p.top}%`, fontSize: `${p.size}rem`, opacity: 0.15 }}
          initial={{ x: '-8vw' }}
          animate={{ x: '108vw' }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          {p.emoji}
        </motion.div>
      ))}
    </div>
  );
}

const VIBES = [
  { emoji: '😌', label: 'Calm', mood: 'okay' },
  { emoji: '😤', label: 'Stressed', mood: 'low' },
  { emoji: '😔', label: 'Low', mood: 'struggling' },
  { emoji: '🔥', label: 'Motivated', mood: 'great' },
  { emoji: '😴', label: 'Tired', mood: 'okay' },
  { emoji: '😊', label: 'Good', mood: 'good' },
];

function calcJournalStreak(journals) {
  if (!journals || journals.length === 0) return 0;
  const days = new Set(journals.map(j => j.created_date ? new Date(j.created_date).toLocaleDateString('en-CA') : null).filter(Boolean));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i <= 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (days.has(d.toLocaleDateString('en-CA'))) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

function HeroSection({ user, userProfile, todayTracker, journals }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = userProfile?.username || user?.full_name?.split(' ')[0] || 'there';
  const streak = userProfile?.current_streak || 0;
  const leaves = userProfile?.leaves || 0;
  const journalStreak = calcJournalStreak(journals);

  return (
    <div className="relative overflow-hidden rounded-3xl mb-5 bg-primary">
      {/* Animated blobs */}
      <motion.div
        className="absolute top-0 right-0 w-40 h-40 rounded-full"
        style={{ background: 'radial-gradient(circle, white 0%, transparent 70%)', transform: 'translate(30%, -30%)' }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.18, 0.28, 0.18] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 left-0 w-32 h-32 rounded-full"
        style={{ background: 'radial-gradient(circle, white 0%, transparent 70%)', transform: 'translate(-30%, 30%)' }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.12, 0.22, 0.12] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />

      <div className="relative p-5 pb-4">
        <div className="flex items-start justify-between mb-3 gap-2">
          <div className="min-w-0">
            <p className="text-white/70 text-sm font-medium">{greeting} 👋</p>
            <h1 className="text-white text-2xl font-black mt-0.5 leading-tight truncate">{name}</h1>
          </div>
          <div className="flex-shrink-0">
            <div className="flex items-center gap-1 bg-white/20 backdrop-blur rounded-2xl px-3 py-2">
              <span className="text-base">🍃</span>
              <span className="text-white font-black text-base">{leaves}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {streak > 0 && (
            <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur rounded-2xl px-3 py-2">
              <span className="text-base">🔥</span>
              <span className="text-white font-bold text-sm">{streak}d streak</span>
            </div>
          )}
          {journalStreak > 0 && (
            <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur rounded-2xl px-3 py-2">
              <span className="text-base">✍️</span>
              <span className="text-white font-bold text-sm">{journalStreak}d journaling</span>
            </div>
          )}
          {todayTracker ? (
            <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur rounded-2xl px-3 py-2">
              <span className="text-base">✅</span>
              <span className="text-white font-bold text-sm">Checked in</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-white/30 backdrop-blur rounded-2xl px-3 py-2 border border-white/40 animate-pulse">
              <span className="text-base">⚡</span>
              <span className="text-white font-bold text-sm">Check in today</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuickVibeCheck({ todayTracker }) {
  const [selected, setSelected] = useState(null);
  const [saved, setSaved] = useState(false);
  const queryClient = useQueryClient();

  const saveMood = useMutation({
    mutationFn: (vibe) => base44.entities.MoodEntry.create({ mood: vibe.mood, activities: [vibe.label.toLowerCase()] }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moodEntries'] });
      setSaved(true);
    },
  });

  const handleSelect = (vibe) => {
    if (saved || saveMood.isPending) return;
    setSelected(vibe.label);
    saveMood.mutate(vibe);
  };

  if (todayTracker && !selected) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
      <p className="text-sm font-bold text-slate-600 mb-3 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-violet-500" />
        How are you feeling right now?
      </p>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {VIBES.map((v) => (
          <button
            key={v.label}
            onClick={() => handleSelect(v)}
            className={`flex-shrink-0 flex flex-col items-center gap-1 px-4 py-3 rounded-2xl font-semibold text-xs transition-all ${
              selected === v.label
                ? 'bg-violet-600 text-white scale-105 shadow-lg shadow-violet-300'
                : 'bg-white text-slate-600 shadow-sm hover:shadow-md hover:scale-105'
            }`}
          >
            <span className="text-2xl">{v.emoji}</span>
            {v.label}
          </button>
        ))}
      </div>
      {selected && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
          {saved ? (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-2xl px-4 py-3">
              <span className="text-green-600 text-sm font-semibold">✓ Saved!</span>
              <Link to={createPageUrl('Feelings')} className="ml-auto text-xs text-violet-600 font-semibold flex items-center gap-1">
                Track it fully <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-center bg-violet-50 border border-violet-200 rounded-2xl px-4 py-3">
              <span className="text-xs text-violet-500">Saving…</span>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}

const SCHOOL_MODE_STORAGE_KEY = 'school_event_mode';

const SCHOOL_MODE_META = {
  finals:       { label: 'Finals Week',    emoji: '📝', color: 'from-rose-500 to-pink-500',     tip: 'Encouragement & study tools →' },
  ap_season:    { label: 'AP Season',      emoji: '🎓', color: 'from-violet-500 to-purple-600', tip: 'Study tips & AP resources →' },
  test_tomorrow:{ label: 'Test Tomorrow',  emoji: '😬', color: 'from-sky-500 to-blue-500',      tip: 'Your game plan for tonight →' },
  project_week: { label: 'Big Project',    emoji: '📋', color: 'from-amber-500 to-orange-500',  tip: 'Time management tools →' },
  on_break:     { label: 'On Break',       emoji: '🏖️', color: 'from-teal-500 to-emerald-500',  tip: '7-day break challenge →' },
  normal:       { label: 'Regular Week',   emoji: '☀️', color: 'from-emerald-500 to-teal-500',  tip: 'Productivity & habits →' },
};

function SchoolModePair() {
  const [mode] = React.useState(() => localStorage.getItem(SCHOOL_MODE_STORAGE_KEY) || null);
  const meta = mode ? SCHOOL_MODE_META[mode] : null;

  return (
    <div className="grid grid-cols-2 gap-3">
      {/* Feelings card */}
      <Link to={createPageUrl('Feelings')}>
        <motion.div
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="rounded-2xl p-4 h-full bg-gradient-to-br from-violet-500 to-purple-600 shadow-md cursor-pointer"
        >
          <Heart className="w-6 h-6 text-white/80 mb-2" />
          <p className="text-white font-black text-sm leading-tight">My Feelings</p>
          <p className="text-white/60 text-xs mt-1">Track mood & journal</p>
          <p className="text-white/80 text-xs mt-3 font-semibold">Open →</p>
        </motion.div>
      </Link>

      {/* School Mode card */}
      <Link to="/SchoolModeHub">
        <motion.div
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className={`rounded-2xl p-4 h-full bg-gradient-to-br ${meta ? meta.color : 'from-slate-400 to-slate-500'} shadow-md cursor-pointer`}
        >
          <BookOpen className="w-6 h-6 text-white/80 mb-2" />
          {meta ? (
            <>
              <p className="text-white font-black text-sm leading-tight">{meta.emoji} {meta.label}</p>
              <p className="text-white/70 text-xs mt-1">{meta.tip}</p>
            </>
          ) : (
            <>
              <p className="text-white font-black text-sm leading-tight">School Mode</p>
              <p className="text-white/70 text-xs mt-1">Set your current mode →</p>
            </>
          )}
        </motion.div>
      </Link>
    </div>
  );
}

export default function Home() {
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * quotes.length));

  useEffect(() => {
    const t = setInterval(() => setQuoteIdx(i => (i + 1) % quotes.length), 10000);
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
    queryFn: () => base44.entities.JournalEntry.list('-created_date', 100),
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

  useDailyReminder({
    enabled: userProfile?.notification_consent === true,
    notifHour: userProfile?.notification_hour ?? 20,
    notifType: userProfile?.notification_type ?? 'email',
    trackerDone: !!todayTracker,
    userName: userProfile?.username || user?.full_name || 'there',
    userEmail: user?.email,
  });

  const quickActions = [
    { label: 'How I feel', emoji: '💭', page: 'Feelings', gradient: 'from-violet-500 to-purple-600', glow: 'shadow-violet-300' },
    { label: 'Chill out', emoji: '🧘', page: 'CopingMechanisms', gradient: 'from-pink-500 to-rose-500', glow: 'shadow-pink-300' },
    { label: 'Vent it', emoji: '✍️', page: 'Feelings', gradient: 'from-blue-500 to-indigo-600', glow: 'shadow-blue-300' },
    { label: 'Get help', emoji: '💬', page: 'TextTherapist', gradient: 'from-emerald-500 to-teal-600', glow: 'shadow-emerald-300' },
  ];

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(160deg, #f5f3ff 0%, #fdf4ff 40%, #fff0f9 70%, #f0fdf4 100%)' }}>
      <FloatingParticles />
      <div className="relative z-10 max-w-2xl mx-auto px-4 pt-6 pb-28">

        {/* Hero */}
        <HeroSection user={user} userProfile={userProfile} todayTracker={todayTracker} journals={journals} />

        {/* Quick Vibe Check */}
        <QuickVibeCheck todayTracker={todayTracker} />

        {/* Daily Check-in CTA */}
        {!todayTracker && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-5">
            <Link to={createPageUrl('Feelings')}>
              <motion.div
                whileHover={{ scale: 1.02, brightness: 1.05 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="relative overflow-hidden rounded-3xl p-5 cursor-pointer bg-primary shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-6xl opacity-20">⚡</div>
                <p className="text-white/80 text-xs font-semibold uppercase tracking-widest mb-1">Daily Check-in</p>
                <h2 className="text-white font-black text-xl mb-1">How are you really doing?</h2>
                <p className="text-white/70 text-sm">Mood, sleep, stress — takes 2 mins</p>
                <div className="mt-3 inline-flex items-center gap-1 bg-white/20 rounded-full px-3 py-1">
                  <Zap className="w-3 h-3 text-yellow-300" />
                  <span className="text-white text-xs font-bold">+20 🍃 when done</span>
                </div>
              </motion.div>
            </Link>
          </motion.div>
        )}

        {/* Stressed Coping Highlight */}
        {moodEntries.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="mb-5">
            <StressedCopingHighlight moodEntries={moodEntries} />
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-5">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Quick Actions</p>
          <div className="grid grid-cols-4 gap-2.5">
            {quickActions.map((action, i) => (
              <motion.div key={action.label} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.06 }}>
                <Link to={createPageUrl(action.page)}>
                  <motion.div
                    whileHover={{ scale: 1.1, y: -3 }}
                    whileTap={{ scale: 0.93 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                    className="rounded-2xl p-3 text-center cursor-pointer shadow-md hover:shadow-lg bg-primary"
                  >
                    <span className="text-2xl block mb-1">{action.emoji}</span>
                    <p className="text-primary-foreground text-xs font-bold leading-tight">{action.label}</p>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Feelings + School Mode side by side */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-5">
          <SchoolModePair />
        </motion.div>

        {/* Weekly Summary */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="mb-5">
          <WeeklySummary moodEntries={moodEntries} trackers={dailyTrackers} userEmail={user?.email} />
        </motion.div>

        {/* Recovery Score */}
        {dailyTrackers.length >= 3 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mb-5">
            <RecoveryScore trackers={dailyTrackers} journals={journals} />
          </motion.div>
        )}

        {/* Burnout Warning */}
        {recentTrackers.length >= 3 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-5">
            <BurnoutWarningCard trackers={dailyTrackers} />
          </motion.div>
        )}

        {/* Tiny Wins */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mb-5">
          <TinyWins />
        </motion.div>

        {/* Weekly Challenges */}
        {user && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-5">
            <WeeklyChallenges activityLogs={activityLogs} toolRatings={toolRatings} sleepLogs={sleepLogs} />
          </motion.div>
        )}

        {/* Quote Card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mb-5">
          <motion.div
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="relative overflow-hidden rounded-3xl p-5 bg-primary shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="absolute top-2 right-3 text-5xl opacity-10">✨</div>
            <Star className="w-4 h-4 text-yellow-400 mb-2" />
            <AnimatePresence mode="wait">
              <motion.p
                key={quoteIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="text-white font-bold text-base leading-snug"
              >
                "{quotes[quoteIdx]}"
              </motion.p>
            </AnimatePresence>
            <p className="text-white/40 text-xs mt-3">FlockMind daily reminder</p>
          </motion.div>
        </motion.div>

        {/* Leaf Balance */}
        {userProfile !== undefined && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mb-5">
            <Link to={createPageUrl('LeafShop')}>
              <motion.div
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                className="relative overflow-hidden rounded-3xl p-5 cursor-pointer bg-primary shadow-md hover:shadow-xl transition-shadow"
              >
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-6xl opacity-10">🍃</div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-green-200 text-xs font-bold uppercase tracking-widest">Leaf Balance</p>
                  <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1">
                    <span>🍃</span>
                    <span className="text-white font-black text-lg">{userProfile?.leaves ?? 0}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Check-in', reward: '+20' },
                    { label: 'Journal', reward: '+15' },
                    { label: 'Coping tool', reward: '+10' },
                  ].map(item => (
                    <div key={item.label} className="bg-white/10 rounded-xl px-2 py-2 text-center">
                      <p className="text-green-200 font-black text-sm">{item.reward} 🍃</p>
                      <p className="text-green-300/70 text-xs">{item.label}</p>
                    </div>
                  ))}
                </div>
                <p className="text-green-300/60 text-xs mt-3 text-right">Tap to visit shop →</p>
              </motion.div>
            </Link>
          </motion.div>
        )}

        {/* Crisis Resources */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <div className="rounded-3xl overflow-hidden bg-primary">
            <div className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-violet-300 flex-shrink-0" />
                <p className="text-white font-bold text-sm">Need urgent support?</p>
              </div>
              <p className="text-white/60 text-xs mb-3">You're not alone — reach out anytime 💜</p>
              <div className="space-y-2">
                <a href="tel:988" className="flex items-center justify-between p-3 bg-white/10 rounded-2xl hover:bg-white/20 transition-all">
                  <span className="text-white/90 font-semibold text-sm">988 Suicide & Crisis Lifeline</span>
                  <Phone className="w-4 h-4 text-violet-300" />
                </a>
                <a href="sms:741741" className="flex items-center justify-between p-3 bg-white/10 rounded-2xl hover:bg-white/20 transition-all">
                  <span className="text-white/90 font-semibold text-sm">Text HELLO to 741741</span>
                  <MessageSquare className="w-4 h-4 text-violet-300" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}