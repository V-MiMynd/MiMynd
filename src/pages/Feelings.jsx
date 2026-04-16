import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp, BookOpen, Plus, Calendar, Activity,
  ChevronRight, ClipboardList, Bell
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { format, subDays, parseISO, isSameDay, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import QuickMoodCheckin from '@/components/QuickMoodCheckin';
import MoodChart from '@/components/MoodChart';
import { moods } from '@/components/MoodSelector';
import DailyTrackerForm from '@/components/DailyTrackerForm';
import PatternDetection from '@/components/PatternDetection';
import PersonalizedCoping from '@/components/PersonalizedCoping';
import JournalEditor from '@/components/JournalEditor';
import MonthlyMoodCalendar from '@/components/MonthlyMoodCalendar';
import BurnoutWeather from '@/components/BurnoutWeather';
import BurnoutInsights from '@/components/BurnoutInsights';
import BurnoutAnalysis from '@/components/BurnoutAnalysis';
import MoodPressureChart from '@/components/MoodPressureChart';
import WellnessTrends from '@/components/WellnessTrends';
import { averageTrackersByDate, getMoodEmoji } from '@/utils/trackerUtils';
import EmotionDiscovery from './EmotionDiscovery';
import HabitTree from '@/components/HabitTree';
import usePullToRefresh from '@/hooks/usePullToRefresh';

const moodEmojis = {
  'great': '😊', 'good': '🙂', 'okay': '😐', 'low': '😔', 'struggling': '😢'
};

function getMoodFromScore(score) {
  if (score >= 8) return 'great';
  if (score >= 6) return 'good';
  if (score >= 4) return 'okay';
  if (score >= 2) return 'low';
  return 'struggling';
}

// Reset at midnight local time
function isTodayLocal(dateStr) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  return dateStr === today;
}

export default function Feelings() {
  const [activeTab, setActiveTab] = useState('tracker');
  const [showDailyTracker, setShowDailyTracker] = useState(false);
  const [showJournalEditor, setShowJournalEditor] = useState(false);
  const [selectedJournal, setSelectedJournal] = useState(null);
  const queryClient = useQueryClient();

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['moodEntries'] });
    queryClient.invalidateQueries({ queryKey: ['journalEntries'] });
    queryClient.invalidateQueries({ queryKey: ['dailyTrackers'] });
  }, [queryClient]);

  const { isPulling, pullDistance, threshold } = usePullToRefresh(handleRefresh);

  const { data: moodEntries = [] } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-created_date', 100)
  });

  const { data: journals = [] } = useQuery({
    queryKey: ['journalEntries'],
    queryFn: () => base44.entities.JournalEntry.list('-created_date', 50)
  });

  const { data: rawTrackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.list('-date', 90)
  });

  const { data: userProfileData } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    }
  });

  const { data: activityLogs = [] } = useQuery({
    queryKey: ['activityLogs'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.ActivityLog.filter({ created_by: user.email });
    }
  });

  const averaged = averageTrackersByDate(rawTrackers);
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayTrackers = rawTrackers.filter(t => t.date === todayStr);
  const hasTodayEntry = todayTrackers.length > 0;
  const todayAvg = averaged.find(t => t.date === todayStr);

  const weekEntries = moodEntries.filter(e => new Date(e.created_date) > subDays(new Date(), 7));

  const today = new Date();
  const weekStart = startOfWeek(today);
  const weekEnd = endOfWeek(today);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getMoodForDay = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const avgEntry = averaged.find(t => t.date === dateStr);
    if (avgEntry) return getMoodFromScore(avgEntry.mood_score);
    const dayEntries = moodEntries.filter(e => isSameDay(parseISO(e.created_date), date));
    return dayEntries[dayEntries.length - 1]?.mood;
  };

  const getMoodCount = (moodType) => {
    let count = weekEntries.filter(e => e.mood === moodType).length;
    averaged.filter(t => new Date(t.date + 'T12:00:00') > subDays(new Date(), 7))
      .forEach(t => { if (getMoodFromScore(t.mood_score) === moodType) count++; });
    return count;
  };

  const mostCommonMood = () => {
    const counts = {};
    weekEntries.forEach(e => { counts[e.mood] = (counts[e.mood] || 0) + 1; });
    averaged.filter(t => new Date(t.date + 'T12:00:00') > subDays(new Date(), 7))
      .forEach(t => {
        const m = getMoodFromScore(t.mood_score);
        counts[m] = (counts[m] || 0) + 1;
      });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  };

  const totalCheckins = (() => {
    const tc = averaged.filter(t => new Date(t.date + 'T12:00:00') > subDays(new Date(), 7)).length;
    return weekEntries.length + tc;
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-violet-50/20">
      {/* Pull-to-refresh indicator */}
      {isPulling && (
        <div className="fixed top-12 left-0 right-0 z-40 flex justify-center pointer-events-none">
          <div className="bg-white rounded-full shadow-lg px-4 py-2 flex items-center gap-2 text-sm text-slate-500"
            style={{ transform: `scale(${Math.min(pullDistance / threshold, 1)})`, opacity: Math.min(pullDistance / threshold, 1) }}>
            <div className={`w-4 h-4 border-2 border-slate-300 border-t-indigo-500 rounded-full ${pullDistance >= threshold ? 'animate-spin' : ''}`} />
            {pullDistance >= threshold ? 'Release to refresh' : 'Pull to refresh'}
          </div>
        </div>
      )}
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">My Feelings</h1>
          <p className="text-slate-500 mt-1">Track your emotional journey</p>
        </motion.div>

        {/* Daily Tracker Button */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
          <Card
            className={`border-0 cursor-pointer transition-all relative ${
              hasTodayEntry
                ? 'bg-gradient-to-r from-teal-50 to-sky-50 hover:shadow-md'
                : 'bg-primary hover:shadow-lg'
            }`}
            onClick={() => setShowDailyTracker(true)}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className={hasTodayEntry ? 'text-teal-900' : 'text-white'}>
                  <div className="flex items-center gap-2 mb-1">
                    {hasTodayEntry ? <Bell className="w-5 h-5" /> : <ClipboardList className="w-5 h-5" />}
                    <span className="text-sm font-medium">Daily Tracker</span>
                  </div>
                  <h3 className="text-xl font-semibold">
                    {hasTodayEntry ? "Today's entry completed ✓" : "Track your day"}
                  </h3>
                  <p className={`text-sm mt-1 ${hasTodayEntry ? 'text-teal-700' : 'text-blue-100'}`}>
                    {hasTodayEntry ? "Tap to view or edit" : "Log mood, sleep, study hours & more"}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <ChevronRight className={`w-6 h-6 ${hasTodayEntry ? 'text-teal-400' : 'text-white/80'}`} />
                  {/* Tick marks for today's entries */}
                  {todayTrackers.length > 0 && (
                    <div className="flex gap-0.5">
                      {todayTrackers.map((_, i) => (
                        <div key={i} className="w-1.5 h-4 bg-teal-400 rounded-full" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Sleep Tracker quick link - always visible under daily tracker */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-6">
          <Link to="/SleepTracker">
            <Card className="border-0 shadow-sm bg-gradient-to-r from-indigo-50 to-purple-50 cursor-pointer hover:shadow-md transition-all">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">😴</span>
                  <div>
                    <p className="text-sm font-semibold text-indigo-800">Sleep Tracker</p>
                    <p className="text-xs text-indigo-500">Log tonight's sleep & get AI tips</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-indigo-300" />
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        <AnimatePresence>
          {showDailyTracker && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
              onClick={() => setShowDailyTracker(false)}>
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                onClick={e => e.stopPropagation()} className="w-full max-w-lg">
                <DailyTrackerForm onClose={() => { setShowDailyTracker(false); queryClient.invalidateQueries({ queryKey: ['dailyTrackers'] }); }} existingEntry={null} todayCount={todayTrackers.length} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-6 mb-6 bg-white/60 backdrop-blur">
            <TabsTrigger value="tracker" className="text-xs">Tracker</TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs">Analytics</TabsTrigger>
            <TabsTrigger value="personalized" className="text-xs">For You</TabsTrigger>
            <TabsTrigger value="mood" className="text-xs">Mood</TabsTrigger>
            <TabsTrigger value="discover" className="text-xs">Discover</TabsTrigger>
            <TabsTrigger value="journal" className="text-xs">Journal</TabsTrigger>
          </TabsList>

          {/* TRACKER TAB */}
          <TabsContent value="tracker" className="space-y-4">
            <MonthlyMoodCalendar trackers={rawTrackers} />


            {averaged.length > 0 ? (
              averaged.slice(0, 7).map(tracker => (
                <Card key={tracker.date} className="border-0 shadow-sm bg-white/80 backdrop-blur">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getMoodEmoji(tracker.mood_score)}</span>
                        <div>
                          <p className="text-sm font-semibold text-slate-700">{format(new Date(tracker.date + 'T12:00:00'), 'EEEE, MMM d')}</p>
                          {tracker.count > 1 && <p className="text-xs text-slate-400">{tracker.count} entries averaged</p>}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">😴 {tracker.sleep_hours}h sleep</p>
                        <p className="text-xs text-slate-500">📚 {tracker.study_hours}h study</p>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Badge variant="outline" className="text-xs bg-sky-50 text-sky-700 border-sky-200">
                        Mood {tracker.mood_score >= 7 ? '☀️ High' : tracker.mood_score >= 4 ? '⛅ Mid' : '🌧️ Low'}
                      </Badge>
                      <Badge variant="outline" className="text-xs bg-violet-50 text-violet-700 border-violet-200">
                        Pressure {tracker.pressure_score >= 7 ? '🌩️ High' : tracker.pressure_score >= 4 ? '☁️ Med' : '✨ Low'}
                      </Badge>
                      {tracker.deadlines?.length > 0 && (
                        <Badge variant="outline" className="text-xs bg-rose-50 text-rose-700 border-rose-200">
                          📋 {tracker.deadlines.length} deadline{tracker.deadlines.length > 1 ? 's' : ''}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ClipboardList className="w-10 h-10 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">No tracker entries yet</h3>
                <p className="text-slate-500 mt-2">Start tracking your daily wellness</p>
              </div>
            )}
          </TabsContent>

          {/* ANALYTICS TAB — numbers allowed here */}
          <TabsContent value="analytics" className="space-y-6">
            <BurnoutAnalysis trackers={averaged} />
            <WellnessTrends trackers={averaged} />
            <PatternDetection trackers={averaged} />
          </TabsContent>

          {/* FOR YOU TAB */}
          <TabsContent value="personalized" className="space-y-4">
            {!hasTodayEntry ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Activity className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">Complete your Daily Tracker</h3>
                <p className="text-slate-500 mt-2">Get personalised insights after tracking your mood today</p>
                <Button className="mt-4 bg-primary text-primary-foreground" onClick={() => setShowDailyTracker(true)}>
                  Track Today
                </Button>
              </div>
            ) : (
              <>
                <BurnoutWeather trackers={averaged} showDetails={true} />
                <BurnoutInsights trackers={rawTrackers} journals={journals} />
                <PersonalizedCoping todayTracker={todayAvg} />
              </>
            )}
          </TabsContent>

          {/* MOOD TAB */}
          <TabsContent value="mood" className="space-y-6">
            {averaged.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Activity className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">Not enough data yet</h3>
                <p className="text-slate-500 mt-2">Complete your first daily tracker to see mood insights</p>
              </div>
            ) : (
              <>
                {/* Weekly Calendar */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />This Week
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between">
                        {weekDays.map(day => {
                          const mood = getMoodForDay(day);
                          const isToday = isSameDay(day, today);
                          return (
                            <div key={day.toString()} className="flex flex-col items-center">
                              <span className="text-xs text-slate-400 mb-1">{format(day, 'EEE')}</span>
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${isToday ? 'ring-2 ring-blue-400 ring-offset-2' : ''} ${mood ? 'bg-slate-50' : 'bg-slate-100'}`}>
                                {mood ? moodEmojis[mood] : <span className="text-xs text-slate-300">{format(day, 'd')}</span>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Mood Trend Chart — now includes daily tracker data */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />Mood Trend (7 days)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <MoodChart entries={moodEntries} trackers={averaged} />
                    </CardContent>
                  </Card>
                </motion.div>

                {/* 30-Day Mood & Pressure Chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                        <Activity className="w-4 h-4" />Mood & Pressure (30 days)
                      </CardTitle>
                      <p className="text-xs text-slate-400">Identify patterns in your burnout triggers</p>
                    </CardHeader>
                    <CardContent>
                      <MoodPressureChart trackers={averaged} />
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="border-0 shadow-sm bg-white/80">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl mb-1">{mostCommonMood() ? moodEmojis[mostCommonMood()] : '—'}</div>
                      <p className="text-xs text-slate-500">Most Common This Week</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-sm bg-white/80">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-slate-800 mb-1">{totalCheckins}</div>
                      <p className="text-xs text-slate-500">Check-ins This Week</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Mood Distribution */}
                <Card className="border-0 shadow-sm bg-white/80">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                      <Activity className="w-4 h-4" />Mood Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {moods.map(mood => {
                        const count = getMoodCount(mood.value);
                        const pct = totalCheckins > 0 ? Math.round(count / totalCheckins * 100) : 0;
                        return (
                          <div key={mood.value} className="flex items-center gap-3">
                            <span className="text-lg">{mood.emoji}</span>
                            <div className="flex-1">
                              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }}
                                  className={`h-full rounded-full ${mood.value === 'great' ? 'bg-teal-400' : mood.value === 'good' ? 'bg-sky-400' : mood.value === 'okay' ? 'bg-indigo-300' : mood.value === 'low' ? 'bg-violet-400' : 'bg-purple-500'}`}
                                />
                              </div>
                            </div>
                            <span className="text-sm text-slate-500 w-8">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* DISCOVER TAB */}
          <TabsContent value="discover" className="space-y-4">
            <HabitTree
              streak={userProfileData?.current_streak || 0}
              copingCount={activityLogs.filter(l => l.activity_type === 'coping_tool').length}
            />
            <EmotionDiscovery />
          </TabsContent>

          {/* JOURNAL TAB */}
          <TabsContent value="journal" className="space-y-3">
            <Button onClick={() => { setSelectedJournal(null); setShowJournalEditor(true); }}
              className="w-full bg-primary text-primary-foreground mb-4">
              <Plus className="w-4 h-4 mr-2" />New Journal Entry
            </Button>

            {journals.length > 0 ? journals.map(journal => (
              <Card key={journal.id} className="border-0 shadow-sm bg-white/80 backdrop-blur cursor-pointer hover:shadow-md transition-all"
                onClick={() => { setSelectedJournal(journal); setShowJournalEditor(true); }}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-800 mb-1">{journal.title || 'Untitled Entry'}</h3>
                      <p className="text-xs text-slate-500">{format(new Date(journal.created_date), 'MMM d, yyyy • h:mm a')}</p>
                    </div>
                    {journal.mood && <span className="text-2xl">{moodEmojis[journal.mood]}</span>}
                  </div>
                  {journal.content && <p className="text-sm text-slate-600 line-clamp-2 mb-2">{journal.content}</p>}
                  {journal.tags?.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                      {journal.tags.slice(0, 3).map((tag, i) => <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>)}
                      {journal.tags.length > 3 && <Badge variant="secondary" className="text-xs">+{journal.tags.length - 3}</Badge>}
                    </div>
                  )}
                </CardContent>
              </Card>
            )) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-10 h-10 text-violet-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">No journal entries yet</h3>
                <p className="text-slate-500 mt-2">Start writing to track your thoughts</p>
              </div>
            )}
          </TabsContent>

          <AnimatePresence>
            {showJournalEditor && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                onClick={() => setShowJournalEditor(false)}>
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                  onClick={e => e.stopPropagation()} className="w-full max-w-2xl">
                  <JournalEditor
                    journal={selectedJournal}
                    onClose={() => { setShowJournalEditor(false); setSelectedJournal(null); }}
                    moodEntries={moodEntries}
                    trackers={rawTrackers}
                    journals={journals}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </Tabs>
      </div>
    </div>
  );
}