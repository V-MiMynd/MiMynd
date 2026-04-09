import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  MessageSquare, 
  Heart,
  Brain,
  User,
  Edit3,
  AlertCircle,
  Phone,
  Moon,
  Sparkles,
  Bell,
  ShoppingBag
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import DailyQuests from '@/components/DailyQuests';
import BurnoutWarningCard from '@/components/BurnoutWarningCard';
import XPPopup from '@/components/XPPopup';
import WeeklyGoals from '@/components/WeeklyGoals';
import TodoList from '@/components/TodoList';

const quotes = [
  "You are braver than you believe, stronger than you seem, and smarter than you think.",
  "Progress, not perfection.",
  "It's okay to not be okay.",
  "Your mental health is a priority, not a luxury.",
  "Small steps forward are still steps forward.",
  "You don't have to be positive all the time. It's perfectly okay to feel sad, angry, annoyed, frustrated, scared, or anxious.",
  "Healing is not linear.",
  "Be patient with yourself. Nothing blooms all year.",
  "You are worthy of rest.",
  "One day at a time.",
  "Asking for help is a sign of strength.",
  "You've survived 100% of your bad days so far.",
  "Feelings are visitors — let them come and go.",
  "You don't have to earn rest.",
  "It's okay to outgrow things that no longer serve you.",
  "Your best is always enough.",
  "Comparison is the thief of joy.",
  "Breathe. You've got this.",
  "Every storm runs out of rain.",
  "You are not your thoughts.",
  "Kindness begins with being kind to yourself.",
  "Rest is productive.",
  "You are doing better than you think.",
  "Your feelings are valid, always.",
  "Growth often feels uncomfortable — that means it's working.",
  "Today, give yourself permission to just be.",
  "You matter more than your productivity.",
  "There is strength in vulnerability.",
  "Take up space. You deserve to be here.",
  "It's okay to set boundaries — that's self-respect.",
];

const BreathingBird = () => {
  const [phase, setPhase] = useState('inhale');
  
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

  const getScale = () => {
    if (phase === 'inhale') return 1.3;
    if (phase === 'hold') return 1.3;
    return 0.8;
  };

  const getInstruction = () => {
    if (phase === 'inhale') return 'Breathe In';
    if (phase === 'hold') return 'Hold';
    return 'Breathe Out';
  };

  return (
    <div className="relative h-48 flex flex-col items-center justify-center">
      <motion.div
        animate={{
          scale: getScale(),
          opacity: [0.6, 1, 0.6]
        }}
        transition={{
          duration: phase === 'inhale' ? 4 : phase === 'hold' ? 7 : 8,
          ease: "easeInOut"
        }}
        className="relative"
      >
        <svg width="120" height="120" viewBox="0 0 100 100" className="filter drop-shadow-lg">
          <path
            d="M50 20 Q30 35 30 50 Q30 70 50 85 Q70 70 70 50 Q70 35 50 20 Z"
            fill="url(#birdGradient)"
            opacity="0.9"
          />
          <defs>
            <linearGradient id="birdGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="50%" stopColor="#93c5fd" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>
      <motion.p
        key={phase}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm font-semibold text-slate-600 mt-4"
      >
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

  const todayQuote = quotes[quoteIdx];

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false
  });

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

  const { data: todaySleep } = useQuery({
    queryKey: ['todaySleep'],
    queryFn: async () => {
      const logs = await base44.entities.SleepLog.filter({ date: new Date().toISOString().split('T')[0] });
      return logs[0] || null;
    },
    enabled: !!user
  });

  const { data: todayTracker } = useQuery({
    queryKey: ['todayTracker'],
    queryFn: async () => {
      const trackers = await base44.entities.DailyTracker.filter({ 
        date: new Date().toISOString().split('T')[0] 
      });
      return trackers.length > 0 ? trackers[0] : null;
    },
    enabled: !!user
  });

  const calculateBurnoutScore = () => {
    if (dailyTrackers.length < 3) return null;
    const score = dailyTrackers.reduce((sum, t) => {
      return sum + ((t.pressure_score * 2 - t.mood_score) / 2);
    }, 0) / dailyTrackers.length;
    return Math.round(score * 10) / 10;
  };

  const burnoutScore = calculateBurnoutScore();

  const quickButtons = [
    { label: 'Daily Tracker', icon: Edit3, page: 'Feelings', color: 'from-blue-400 to-indigo-500' },
    { label: 'Journal', icon: BookOpen, page: 'Feelings', color: 'from-purple-400 to-violet-500' },
    { label: 'Coping Tools', icon: Brain, page: 'CopingMechanisms', color: 'from-emerald-400 to-teal-500' },
    { label: 'Sleep', icon: Moon, page: 'SleepTracker', color: 'from-blue-500 to-indigo-600' },
    { label: 'Support', icon: MessageSquare, page: 'TextTherapist', color: 'from-violet-400 to-purple-500' },
    { label: 'Leaf Shop', icon: ShoppingBag, page: 'LeafShop', color: 'from-green-400 to-emerald-500' }
  ];

  // Reminder email
  useEffect(() => {
    if (!user || todayTracker || !userProfile?.notification_consent) return;
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const notifHour = userProfile?.notification_hour ?? 20;
    const isPastReminder = hours > notifHour || (hours === notifHour && minutes >= 0);
    if (!isPastReminder) return;
    const lastNotified = localStorage.getItem('lastTrackerReminder');
    const today = now.toISOString().split('T')[0];
    if (lastNotified === today) return;
    localStorage.setItem('lastTrackerReminder', today);
    const name = userProfile?.username || user.full_name || 'there';
    const emailHtml = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="background:#ffffff;margin:0;padding:48px 40px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;">
  <h1 style="font-size:38px;font-weight:800;margin:0 0 28px 0;color:#38bdf8;">Don’t lose your streak!</h1>
  <p style="font-size:17px;color:#1e293b;line-height:1.75;margin:0 0 24px 0;font-style:italic;">
    Hey ${name}! Quick check-in time! How are you feeling today?<br/>
    Just a 30-second check-in can make a difference, in both how you feel and how we can help you.
  </p>
  <p style="font-size:17px;color:#1e293b;line-height:1.9;margin:0 0 40px 0;font-style:italic;">
    <a href="https://flockmind.base44.app" style="color:#1e293b;text-decoration:none;">https://flockmind.base44.app</a><br/>
    Lots of love,<br/>
    FlockMind
  </p>
  <div style="text-align:center;">
    <p style="font-size:22px;font-weight:900;letter-spacing:4px;color:#1e3a8a;margin:0;">FLOCKMIND</p>
  </div>
</body></html>`;
    base44.integrations.Core.SendEmail({
      to: user.email,
      subject: "Don\u2019t lose your streak! \uD83D\uDC26 FlockMind",
      body: emailHtml
    }).catch(() => {});
  }, [user, todayTracker, userProfile]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-sage-50/30 to-purple-50/20">
      <XPPopup />
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Breathing Bird */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white/80 to-white/60 backdrop-blur">
            <CardContent className="p-6">
              <BreathingBird />
            </CardContent>
          </Card>
        </motion.div>

        {/* Daily Check-in */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <Link to={createPageUrl('Feelings')}>
            <Card className={`border-0 shadow-md cursor-pointer transition-all ${
              todayTracker 
                ? 'bg-gradient-to-r from-emerald-50 to-teal-50 hover:shadow-lg'
                : 'bg-gradient-to-r from-blue-400 to-indigo-500 hover:shadow-xl'
            }`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className={todayTracker ? 'text-emerald-900' : 'text-white'}>
                    <h3 className="font-bold text-lg mb-1">
                      {todayTracker ? '✓ Today\'s Check-in Complete' : '🌅 Daily Check-in'}
                    </h3>
                    <p className="text-sm opacity-90">
                      {todayTracker 
                        ? 'Nice work! View your insights'
                        : 'How are you feeling today?'}
                    </p>
                  </div>
                  <Heart className={`w-8 h-8 ${todayTracker ? 'text-emerald-600' : 'text-white'}`} />
                </div>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        {/* Sleep Quick Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-6"
        >
          <Link to={createPageUrl('SleepTracker')}>
            <Card className={`border-0 shadow-md cursor-pointer transition-all ${
              todaySleep
                ? 'bg-gradient-to-r from-indigo-50 to-purple-50 hover:shadow-lg'
                : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:shadow-xl'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className={todaySleep ? 'text-indigo-900' : 'text-white'}>
                    <h3 className="font-bold text-base mb-0.5">
                      {todaySleep ? '🌙 Sleep Logged' : '🌙 Log Last Night\'s Sleep'}
                    </h3>
                    <p className="text-xs opacity-80">
                      {todaySleep
                        ? `${todaySleep.sleep_hours}h · ${['','Very Poor','Poor','Fair','Good','Excellent'][todaySleep.sleep_quality]}`
                        : 'Track your sleep quality & get tips'}
                    </p>
                  </div>
                  <Moon className={`w-7 h-7 ${todaySleep ? 'text-indigo-400' : 'text-white'}`} />
                </div>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        {/* Burnout Score (Returning Users Only) */}
        {burnoutScore !== null && userProfile && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6"
          >
            <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-slate-800">Your Burnout Score</h3>
                    <p className="text-xs text-slate-500">Based on your last 3 entries</p>
                  </div>
                  <div className={`text-2xl font-bold ${
                    burnoutScore >= 7 ? 'text-purple-600' :
                    burnoutScore >= 4 ? 'text-blue-600' :
                    'text-green-600'
                  }`}>
                    {burnoutScore}/10
                  </div>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(burnoutScore / 10) * 100}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className={`h-2 rounded-full ${
                      burnoutScore >= 7 ? 'bg-purple-500' :
                      burnoutScore >= 4 ? 'bg-blue-500' :
                      'bg-green-500'
                    }`}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Quick Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickButtons.map((btn, index) => (
              <motion.div
                key={btn.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.45 + index * 0.05 }}
              >
                <Link to={createPageUrl(btn.page)}>
                  <Card className={`border-0 shadow-md hover:shadow-lg transition-all cursor-pointer bg-gradient-to-br ${btn.color} group`}>
                    <CardContent className="p-4 text-center">
                      <btn.icon className="w-8 h-8 text-white mx-auto mb-2 group-hover:scale-110 transition-transform" />
                      <p className="text-sm font-semibold text-white">{btn.label}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Predictive Burnout Warning */}
        {dailyTrackers.length >= 3 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="mb-6">
            <BurnoutWarningCard trackers={dailyTrackers} />
          </motion.div>
        )}

        {/* Weekly Goals */}
        {user && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.58 }} className="mb-6">
            <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
              <CardContent className="p-4">
                <WeeklyGoals />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* To-Do List */}
        {user && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62 }} className="mb-6">
            <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
              <CardContent className="p-4">
                <TodoList />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Daily Quests */}
        {user && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-6"
          >
            <DailyQuests activityLogs={activityLogs} />
          </motion.div>
        )}

        {/* Gamified streak + points banner */}
        {/* Leaf Balance */}
        {userProfile && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.72 }} className="mb-6">
            <Link to={createPageUrl('LeafShop')}>
              <Card className="border-0 shadow-md bg-gradient-to-r from-green-400 to-emerald-500 cursor-pointer hover:shadow-lg transition-all">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="text-white">
                    <p className="text-xs font-medium opacity-90">Your Leaf Balance</p>
                    <p className="text-2xl font-bold">🍃 {userProfile.leaves || 0}</p>
                    <p className="text-xs opacity-80 mt-0.5">Tap to visit the Leaf Shop</p>
                  </div>
                  <ShoppingBag className="w-10 h-10 text-white/70" />
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        )}

        {userProfile && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
            className="mb-6"
          >
            <Card className="border-0 shadow-xl bg-gradient-to-r from-violet-600 to-indigo-700 overflow-hidden relative">
              <div className="absolute inset-0 opacity-10">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="absolute rounded-full bg-white"
                    style={{ width: 40+i*20, height: 40+i*20, top: `${i*12}%`, right: `${i*8-5}%`, opacity: 0.3 }} />
                ))}
              </div>
              <CardContent className="p-4 relative">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center gap-3">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="text-4xl"
                    >🔥</motion.div>
                    <div>
                      <p className="font-extrabold text-2xl leading-tight">{userProfile.current_streak || 0}</p>
                      <p className="text-xs text-white/80">day streak 🏆 Best: {userProfile.longest_streak || 0}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-2xl leading-tight">⭐ {userProfile.points || 0}</p>
                    <p className="text-xs text-white/80">{userProfile.badges?.length || 0} badges unlocked</p>
                  </div>
                </div>
                {userProfile.current_streak === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-3 text-center"
                  >
                    <p className="text-white/90 text-xs font-medium">🚀 Start your streak today — complete the daily tracker!</p>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Calming Quote */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mb-6"
        >
          <Card className="border-0 shadow-md bg-gradient-to-r from-purple-50 to-blue-50">
            <CardContent className="p-5">
              <AnimatePresence mode="wait">
                <motion.p
                  key={quoteIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5 }}
                  className="text-center text-slate-700 italic leading-relaxed"
                >
                  "{todayQuote}"
                </motion.p>
              </AnimatePresence>
              <div className="flex justify-center gap-1 mt-3">
                {[...Array(Math.min(5, quotes.length))].map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full transition-all"
                    style={{ background: i === quoteIdx % 5 ? '#a78bfa' : '#e2e8f0' }} />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Crisis Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-indigo-800 text-xs">In Crisis?</h3>
                  <p className="text-xs text-indigo-700">Get help immediately:</p>
                </div>
              </div>
              <div className="space-y-2">
                <a 
                  href="tel:988"
                  className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all"
                >
                  <span className="text-xs font-medium text-slate-800">988 Suicide & Crisis Lifeline</span>
                  <Phone className="w-3 h-3 text-indigo-600" />
                </a>
                <a 
                  href="sms:741741?body=HELLO"
                  className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all"
                >
                  <span className="text-xs font-medium text-slate-800">Text HELLO to 741741</span>
                  <MessageSquare className="w-3 h-3 text-indigo-600" />
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}