import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  MessageCircle, 
  BookOpen, 
  TrendingUp, 
  Heart,
  Sparkles,
  ArrowRight,
  Sun,
  Moon,
  Cloud
} from 'lucide-react';
import QuickMoodCheckin from '@/components/QuickMoodCheckin';
import MoodChart from '@/components/MoodChart';
import { format } from 'date-fns';

export default function Home() {
  const [showCheckin, setShowCheckin] = useState(false);
  const hour = new Date().getHours();
  
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const Icon = hour < 12 ? Sun : hour < 18 ? Cloud : Moon;

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: moodEntries = [] } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-created_date', 30),
  });

  const { data: recentJournals = [] } = useQuery({
    queryKey: ['recentJournals'],
    queryFn: () => base44.entities.JournalEntry.list('-created_date', 3),
  });

  const todaysMood = moodEntries.find(e => 
    format(new Date(e.created_date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
  );

  const quickActions = [
    { 
      title: 'Talk to Sage', 
      description: 'Chat with your AI companion',
      icon: MessageCircle,
      href: createPageUrl('Chat'),
      color: 'from-sage-500 to-sage-600'
    },
    { 
      title: 'Journal', 
      description: 'Write your thoughts',
      icon: BookOpen,
      href: createPageUrl('Journal'),
      color: 'from-violet-500 to-violet-600'
    },
    { 
      title: 'Mood History', 
      description: 'Track your patterns',
      icon: TrendingUp,
      href: createPageUrl('MoodTracker'),
      color: 'from-amber-500 to-amber-600'
    },
    { 
      title: 'Resources', 
      description: 'Helpful tools & tips',
      icon: Heart,
      href: createPageUrl('Resources'),
      color: 'from-rose-500 to-rose-600'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sage-50/30 to-violet-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 text-sage-600 mb-2">
            <Icon className="w-5 h-5" />
            <span className="text-sm font-medium">{greeting}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-800">
            {user?.full_name?.split(' ')[0] || 'Welcome'}
          </h1>
          <p className="text-slate-500 mt-1">How are you feeling today?</p>
        </motion.div>

        {/* Mood Check-in Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          {showCheckin ? (
            <QuickMoodCheckin onComplete={() => setShowCheckin(false)} />
          ) : (
            <Card 
              className="bg-gradient-to-r from-sage-500 to-sage-600 border-0 cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-[1.01]"
              onClick={() => setShowCheckin(true)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-5 h-5" />
                      <span className="text-sm font-medium opacity-90">Daily Check-in</span>
                    </div>
                    <h3 className="text-xl font-semibold">
                      {todaysMood ? "You've checked in today ✓" : "Take a moment to check in"}
                    </h3>
                    <p className="text-sage-100 text-sm mt-1">
                      {todaysMood ? "Tap to add another entry" : "Track your mood and activities"}
                    </p>
                  </div>
                  <ArrowRight className="w-6 h-6 text-white/80" />
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Mood Chart */}
        {moodEntries.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <Card className="border-0 shadow-lg shadow-slate-200/50 bg-white/80 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-sage-600" />
                  Your Week
                </CardTitle>
              </CardHeader>
              <CardContent>
                <MoodChart entries={moodEntries} />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Quick Actions Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.05 }}
              >
                <Link to={action.href}>
                  <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer bg-white/80 backdrop-blur h-full">
                    <CardContent className="p-4">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-3`}>
                        <action.icon className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-semibold text-slate-800">{action.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{action.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent Journal Entries */}
        {recentJournals.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800">Recent Reflections</h2>
              <Link to={createPageUrl('Journal')} className="text-sm text-sage-600 hover:text-sage-700">
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {recentJournals.slice(0, 2).map((journal) => (
                <Card key={journal.id} className="border-0 shadow-sm bg-white/60 backdrop-blur">
                  <CardContent className="p-4">
                    <p className="text-sm text-slate-600 line-clamp-2">{journal.content}</p>
                    <p className="text-xs text-slate-400 mt-2">
                      {format(new Date(journal.created_date), 'MMM d, h:mm a')}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}