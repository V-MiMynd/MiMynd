import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, TrendingUp, Calendar, Activity } from 'lucide-react';
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval, parseISO, isSameDay } from 'date-fns';
import MoodChart from '@/components/MoodChart';
import { moods } from '@/components/MoodSelector';

const moodEmojis = {
  'great': '😊',
  'good': '🙂',
  'okay': '😐',
  'low': '😔',
  'struggling': '😢',
};

export default function MoodTracker() {
  const [view, setView] = useState('week');

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.list('-created_date', 100),
  });

  // Calculate stats
  const weekEntries = entries.filter(e => 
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

  const commonActivities = () => {
    const counts = {};
    weekEntries.forEach(e => {
      e.activities?.forEach(a => {
        counts[a] = (counts[a] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  };

  // Generate calendar days
  const today = new Date();
  const weekStart = startOfWeek(today);
  const weekEnd = endOfWeek(today);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getMoodForDay = (date) => {
    const dayEntries = entries.filter(e => 
      isSameDay(parseISO(e.created_date), date)
    );
    return dayEntries[dayEntries.length - 1]?.mood;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/30 to-sage-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Link to={createPageUrl('Home')} className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-4">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">Mood Tracker</h1>
          <p className="text-slate-500 mt-1">Understand your patterns</p>
        </motion.div>

        {/* Weekly Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur">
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Mood Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              {entries.length > 0 ? (
                <MoodChart entries={entries} />
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <p className="text-sm">No mood data yet</p>
                  <p className="text-xs mt-1">Check in daily to see your trends</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 gap-4 mb-6"
        >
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
        </motion.div>

        {/* Mood Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <Card className="border-0 shadow-sm bg-white/80">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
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
                            transition={{ duration: 0.5, delay: 0.5 }}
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
        </motion.div>

        {/* Common Activities */}
        {commonActivities().length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="border-0 shadow-sm bg-white/80">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Top Activities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {commonActivities().map(([activity, count]) => (
                    <Badge 
                      key={activity} 
                      variant="secondary"
                      className="bg-amber-50 text-amber-700"
                    >
                      {activity} ({count})
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}