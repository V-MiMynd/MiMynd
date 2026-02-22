import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  BookOpen, 
  Plus,
  Calendar,
  Activity,
  ChevronRight,
  ClipboardList,
  Bell
} from 'lucide-react';
import { format, subDays, parseISO, isSameDay, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import QuickMoodCheckin from '@/components/QuickMoodCheckin';
import MoodChart from '@/components/MoodChart';
import { moods } from '@/components/MoodSelector';
import DailyTrackerForm from '@/components/DailyTrackerForm';
import BurnoutAnalysis from '@/components/BurnoutAnalysis';
import PatternDetection from '@/components/PatternDetection';
import PersonalizedCoping from '@/components/PersonalizedCoping';
import JournalEditor from '@/components/JournalEditor';

const moodEmojis = {
  'great': '😊',
  'good': '🙂',
  'okay': '😐',
  'low': '😔',
  'struggling': '😢',
};

export default function Feelings() {
  const [activeTab, setActiveTab] = useState('tracker');
  const [showCheckin, setShowCheckin] = useState(false);
  const [showDailyTracker, setShowDailyTracker] = useState(false);
  const [showJournalEditor, setShowJournalEditor] = useState(false);
  const [selectedJournal, setSelectedJournal] = useState(null);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const { data: moodEntries = [] } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-created_date', 100),
  });

  const { data: journals = [] } = useQuery({
    queryKey: ['journalEntries'],
    queryFn: () => base44.entities.JournalEntry.list('-created_date', 50),
  });

  const { data: dailyTrackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.list('-date', 30),
  });

  const todayTracker = dailyTrackers.find(t => t.date === new Date().toISOString().split('T')[0]);

  const weekEntries = moodEntries.filter(e => 
    new Date(e.created_date) > subDays(new Date(), 7)
  );

  const getMoodCount = (moodType) => weekEntries.filter(e => e.mood === moodType).length;

  const mostCommonMood = () => {
    const counts = {};
    weekEntries.forEach(e => {
      counts[e.mood] = (counts[e.mood] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0];
  };

  const today = new Date();
  const weekStart = startOfWeek(today);
  const weekEnd = endOfWeek(today);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getMoodForDay = (date) => {
    const dayEntries = moodEntries.filter(e => 
      isSameDay(parseISO(e.created_date), date)
    );
    return dayEntries[dayEntries.length - 1]?.mood;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/30 to-violet-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-slate-800">My Feelings</h1>
          <p className="text-slate-500 mt-1">Track your emotional journey</p>
        </motion.div>

        {/* Daily Tracker Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card 
            className={`border-0 cursor-pointer transition-all ${
              todayTracker 
                ? 'bg-gradient-to-r from-emerald-50 to-teal-50 hover:shadow-md' 
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:shadow-lg'
            }`}
            onClick={() => setShowDailyTracker(true)}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className={todayTracker ? 'text-emerald-900' : 'text-white'}>
                  <div className="flex items-center gap-2 mb-1">
                    {todayTracker ? <Bell className="w-5 h-5" /> : <ClipboardList className="w-5 h-5" />}
                    <span className="text-sm font-medium">Daily Tracker</span>
                  </div>
                  <h3 className="text-xl font-semibold">
                    {todayTracker ? "Today's entry completed ✓" : "Track your day"}
                  </h3>
                  <p className={`text-sm mt-1 ${todayTracker ? 'text-emerald-700' : 'text-amber-100'}`}>
                    {todayTracker ? "Tap to view or edit" : "Log mood, sleep, study hours & more"}
                  </p>
                </div>
                <ChevronRight className={`w-6 h-6 ${todayTracker ? 'text-emerald-400' : 'text-white/80'}`} />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Daily Tracker Modal */}
        <AnimatePresence>
          {showDailyTracker && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
              onClick={() => setShowDailyTracker(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg"
              >
                <DailyTrackerForm 
                  onClose={() => setShowDailyTracker(false)} 
                  existingEntry={todayTracker}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="tracker" className="text-xs">Tracker</TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs">Analytics</TabsTrigger>
            <TabsTrigger value="personalized" className="text-xs">For You</TabsTrigger>
            <TabsTrigger value="mood" className="text-xs">Mood</TabsTrigger>
            <TabsTrigger value="journal" className="text-xs">Journal</TabsTrigger>
          </TabsList>

          <TabsContent value="tracker" className="space-y-4">
            {dailyTrackers.length > 0 ? (
              dailyTrackers.slice(0, 7).map((tracker) => (
                <Card key={tracker.id} className="border-0 shadow-sm bg-white/80 backdrop-blur">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-slate-800">
                          {format(parseISO(tracker.date), 'EEEE, MMM d')}
                        </p>
                        <p className="text-xs text-slate-400">
                          {tracker.date === new Date().toISOString().split('T')[0] ? 'Today' : format(parseISO(tracker.date), 'yyyy')}
                        </p>
                      </div>
                      <Badge className="bg-amber-100 text-amber-700">
                        Mood: {tracker.mood_score}/10
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <span className="text-xs">😴</span>
                        <span>{tracker.sleep_hours}h sleep</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <span className="text-xs">📚</span>
                        <span>{tracker.study_hours}h study</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <span className="text-xs">⚡</span>
                        <span>{tracker.social_energy?.replace('_', ' ')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <span className="text-xs">😰</span>
                        <span>Pressure: {tracker.pressure_score}/10</span>
                      </div>
                    </div>
                    {tracker.deadlines?.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs font-medium text-slate-500 mb-1">Deadlines:</p>
                        <div className="flex flex-wrap gap-1">
                          {tracker.deadlines.slice(0, 2).map((deadline, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {deadline}
                            </Badge>
                          ))}
                          {tracker.deadlines.length > 2 && (
                            <Badge variant="secondary" className="text-xs">
                              +{tracker.deadlines.length - 2} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                    {tracker.physical_symptoms?.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-red-600">
                          Symptoms: {tracker.physical_symptoms.join(', ')}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ClipboardList className="w-10 h-10 text-amber-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">No tracker entries yet</h3>
                <p className="text-slate-500 mt-2">Start tracking your daily wellness</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <BurnoutAnalysis trackers={dailyTrackers} />
            <PatternDetection trackers={dailyTrackers} />
          </TabsContent>

          <TabsContent value="personalized" className="space-y-4">
            <PersonalizedCoping todayTracker={todayTracker} />
          </TabsContent>

          <TabsContent value="mood" className="space-y-6">
            {/* Weekly Calendar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    This Week
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between">
                    {weekDays.map((day) => {
                      const mood = getMoodForDay(day);
                      const isToday = isSameDay(day, today);
                      return (
                        <div 
                          key={day.toString()} 
                          className="flex flex-col items-center"
                        >
                          <span className="text-xs text-slate-400 mb-1">
                            {format(day, 'EEE')}
                          </span>
                          <div className={`
                            w-10 h-10 rounded-xl flex items-center justify-center text-lg
                            ${isToday ? 'ring-2 ring-amber-400 ring-offset-2' : ''}
                            ${mood ? 'bg-slate-50' : 'bg-slate-100'}
                          `}>
                            {mood ? moodEmojis[mood] : (
                              <span className="text-xs text-slate-300">{format(day, 'd')}</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Mood Chart */}
            {moodEntries.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Mood Trend
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MoodChart entries={moodEntries} />
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="border-0 shadow-sm bg-white/80">
                <CardContent className="p-4 text-center">
                  <div className="text-3xl mb-1">
                    {mostCommonMood() ? moodEmojis[mostCommonMood()] : '—'}
                  </div>
                  <p className="text-xs text-slate-500">Most Common This Week</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm bg-white/80">
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold text-slate-800 mb-1">
                    {weekEntries.length}
                  </div>
                  <p className="text-xs text-slate-500">Check-ins This Week</p>
                </CardContent>
              </Card>
            </div>

            {/* Mood Distribution */}
            <Card className="border-0 shadow-sm bg-white/80">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Mood Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {moods.map((mood) => {
                    const count = getMoodCount(mood.value);
                    const percentage = weekEntries.length > 0 
                      ? Math.round((count / weekEntries.length) * 100) 
                      : 0;
                    return (
                      <div key={mood.value} className="flex items-center gap-3">
                        <span className="text-lg">{mood.emoji}</span>
                        <div className="flex-1">
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ duration: 0.5 }}
                              className={`h-full rounded-full ${
                                mood.value === 'great' ? 'bg-emerald-400' :
                                mood.value === 'good' ? 'bg-teal-400' :
                                mood.value === 'okay' ? 'bg-amber-400' :
                                mood.value === 'low' ? 'bg-slate-400' :
                                'bg-purple-400'
                              }`}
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
          </TabsContent>

          <TabsContent value="journal" className="space-y-3">
            <Button
              onClick={() => {
                setSelectedJournal(null);
                setShowJournalEditor(true);
              }}
              className="w-full bg-violet-600 hover:bg-violet-700 mb-4"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Journal Entry
            </Button>

            {journals.length > 0 ? (
              journals.map((journal) => (
                <Card 
                  key={journal.id} 
                  className="border-0 shadow-sm bg-white/80 backdrop-blur cursor-pointer hover:shadow-md transition-all"
                  onClick={() => {
                    setSelectedJournal(journal);
                    setShowJournalEditor(true);
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-violet-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        {journal.title && (
                          <h3 className="font-semibold text-slate-800 truncate">{journal.title}</h3>
                        )}
                        <p className="text-sm text-slate-500 line-clamp-2 mt-0.5">
                          {journal.content}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs text-slate-400">
                            {format(new Date(journal.created_date), 'MMM d, yyyy')}
                          </span>
                          {journal.tags?.slice(0, 2).map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs bg-violet-50 text-violet-600">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-300 flex-shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-10 h-10 text-violet-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">No journal entries yet</h3>
                <p className="text-slate-500 mt-2">Start writing to track your thoughts</p>
              </div>
            )}
          </TabsContent>

          {/* Journal Editor Modal */}
          <AnimatePresence>
            {showJournalEditor && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                onClick={() => setShowJournalEditor(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-2xl"
                >
                  <JournalEditor
                    journal={selectedJournal}
                    onClose={() => {
                      setShowJournalEditor(false);
                      setSelectedJournal(null);
                    }}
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