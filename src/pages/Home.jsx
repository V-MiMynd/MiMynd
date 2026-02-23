import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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
  Award,
  Phone
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

const quotes = [
  "You are braver than you believe, stronger than you seem, and smarter than you think.",
  "Progress, not perfection.",
  "It's okay to not be okay.",
  "Your mental health is a priority, not a luxury.",
  "Small steps forward are still steps forward.",
  "You don't have to be positive all the time. It's perfectly okay to feel sad, angry, annoyed, frustrated, scared, or anxious.",
  "Healing is not linear.",
  "Be patient with yourself. Nothing blooms all year."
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
          {/* Bird body */}
          <ellipse
            cx="50" cy="52"
            rx="18" ry="22"
            fill="url(#birdGradient)"
            opacity="0.95"
          />
          {/* Bird head */}
          <circle
            cx="50" cy="32"
            r="12"
            fill="url(#birdGradient)"
            opacity="0.95"
          />
          {/* Left wing */}
          <path
            d="M32 50 Q20 45 18 52 Q20 58 32 56 Z"
            fill="url(#wingGradient)"
            opacity="0.9"
          />
          {/* Right wing */}
          <path
            d="M68 50 Q80 45 82 52 Q80 58 68 56 Z"
            fill="url(#wingGradient)"
            opacity="0.9"
          />
          {/* Beak */}
          <path
            d="M50 27 L45 30 L50 32 Z"
            fill="#fbbf24"
            opacity="0.95"
          />
          {/* Eye */}
          <circle
            cx="48" cy="30"
            r="2"
            fill="#334155"
            opacity="0.8"
          />
          <defs>
            <linearGradient id="birdGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="50%" stopColor="#93c5fd" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
            <linearGradient id="wingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#818cf8" />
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
  const [todayQuote] = useState(() => quotes[Math.floor(Math.random() * quotes.length)]);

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

  const { data: dailyTrackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.list('-date', 3),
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
    { label: 'Daily Tracker', icon: Edit3, page: 'Feelings', color: 'from-rose-400 to-pink-500' },
    { label: 'Journal', icon: BookOpen, page: 'Feelings', color: 'from-purple-400 to-violet-500' },
    { label: 'Coping Tools', icon: Brain, page: 'CopingMechanisms', color: 'from-emerald-400 to-teal-500' },
    { label: 'Studies', icon: Award, page: 'Studies', color: 'from-blue-400 to-indigo-500' },
    { label: 'Support', icon: MessageSquare, page: 'TextTherapist', color: 'from-violet-400 to-purple-500' },
    { label: 'Profile', icon: User, page: 'Profile', color: 'from-amber-400 to-orange-500' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-sage-50/30 to-purple-50/20">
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
                : 'bg-gradient-to-r from-amber-400 to-orange-500 hover:shadow-xl'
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
                    burnoutScore >= 7 ? 'text-red-600' :
                    burnoutScore >= 4 ? 'text-amber-600' :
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
                      burnoutScore >= 7 ? 'bg-red-500' :
                      burnoutScore >= 4 ? 'bg-amber-500' :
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

        {/* Calming Quote */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mb-6"
        >
          <Card className="border-0 shadow-md bg-gradient-to-r from-purple-50 to-pink-50">
            <CardContent className="p-5">
              <p className="text-center text-slate-700 italic leading-relaxed">
                "{todayQuote}"
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Crisis Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <Card className="border-0 shadow-sm bg-gradient-to-r from-red-50 to-rose-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-800 text-xs">In Crisis?</h3>
                  <p className="text-xs text-red-700">Get help immediately:</p>
                </div>
              </div>
              <div className="space-y-2">
                <a 
                  href="tel:988"
                  className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all"
                >
                  <span className="text-xs font-medium text-slate-800">988 Suicide & Crisis Lifeline</span>
                  <Phone className="w-3 h-3 text-red-600" />
                </a>
                <a 
                  href="sms:741741?body=HELLO"
                  className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all"
                >
                  <span className="text-xs font-medium text-slate-800">Text HELLO to 741741</span>
                  <MessageSquare className="w-3 h-3 text-red-600" />
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}