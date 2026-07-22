import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Flame, Snowflake, Trophy, CheckCircle2, Circle, Lock, Zap } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { triggerXP } from '@/components/XPPopup';
import { triggerBadge } from '@/components/BadgeUnlockToast';

const HABITS = [
  { key: 'daily_tracker', label: 'Daily Check-in', emoji: '📋', activityType: 'daily_tracker', color: 'from-blue-400 to-indigo-500' },
  { key: 'journal', label: 'Journal Entry', emoji: '📓', activityType: 'journal', color: 'from-purple-400 to-violet-500' },
  { key: 'coping_tool', label: 'Coping Tool', emoji: '🧠', activityType: 'coping_tool', color: 'from-emerald-400 to-teal-500' },
  { key: 'study_read', label: 'Read a Study', emoji: '📖', activityType: 'study_read', color: 'from-sky-400 to-blue-500' },
];

const FREEZE_COST = 50;

const MILESTONES = [
  { days: 3,  label: '3-Day Spark',   emoji: '✨', points: 30,  badge: 'spark_starter' },
  { days: 7,  label: 'Week Warrior',  emoji: '🔥', points: 75,  badge: 'week_warrior' },
  { days: 14, label: 'Two Week Titan',emoji: '⚡', points: 150, badge: 'two_week_titan' },
  { days: 30, label: 'Monthly Master',emoji: '👑', points: 400, badge: 'monthly_master' },
];

function getLocalDate(isoString) {
  return isoString?.split('T')[0];
}

function getLast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
}

function calcStreak(activityDates, freezeDates) {
  const dateSet = new Set(activityDates);
  const freezeSet = new Set(freezeDates);
  let streak = 0;
  let d = new Date();
  // Start from yesterday if today not logged yet
  const todayStr = d.toISOString().split('T')[0];
  if (!dateSet.has(todayStr)) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 365; i++) {
    const ds = d.toISOString().split('T')[0];
    if (dateSet.has(ds) || freezeSet.has(ds)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function HabitRow({ habit, logs, freezes, userProfile, onFreeze, freezing }) {
  const qc = useQueryClient();
  const activityDates = logs
    .filter(l => l.activity_type === habit.activityType)
    .map(l => getLocalDate(l.activity_date || l.created_date));
  const freezeDates = freezes
    .filter(f => f.habit_key === habit.key)
    .map(f => f.freeze_date);

  const streak = calcStreak(activityDates, freezeDates);
  const last7 = getLast7Days();
  const today = new Date().toISOString().split('T')[0];
  const doneToday = activityDates.includes(today);

  // Next milestone
  const nextMs = MILESTONES.find(m => m.days > streak);
  const prevMs = [...MILESTONES].reverse().find(m => m.days <= streak);

  const canFreeze = (userProfile?.points || 0) >= FREEZE_COST;

  return (
    <Card className="border-0 shadow-md bg-white overflow-hidden">
      <div className={`h-1 bg-gradient-to-r ${habit.color}`} />
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${habit.color} flex items-center justify-center flex-shrink-0`}>
            <WinEmoji emoji={habit.emoji} size={22} className="inline-block align-middle" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-800 text-sm">{habit.label}</h3>
            {prevMs && <span className="text-xs text-amber-600 font-medium inline-flex items-center gap-1"><WinEmoji emoji="🏅" size={12} className="inline-block align-middle" /> {prevMs.label} achieved!</span>}
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1">
              <Flame className={`w-5 h-5 ${streak > 0 ? 'text-orange-500' : 'text-slate-300'}`} />
              <span className="font-extrabold text-lg text-slate-800">{streak}</span>
            </div>
            <span className="text-xs text-slate-400">day streak</span>
          </div>
        </div>

        {/* 7-day grid */}
        <div className="flex gap-1.5 mb-3">
          {last7.map(date => {
            const done = activityDates.includes(date);
            const frozen = freezeDates.includes(date);
            const isToday = date === today;
            return (
              <div key={date} className="flex-1 flex flex-col items-center gap-1">
                <div className={`w-full aspect-square rounded-lg flex items-center justify-center transition-all ${
                  done ? `bg-gradient-to-br ${habit.color}` :
                  frozen ? 'bg-sky-100 border border-sky-300' :
                  isToday ? 'bg-slate-100 border-2 border-dashed border-slate-300' :
                  'bg-slate-100'
                }`}>
                  {done ? <CheckCircle2 className="w-3 h-3 text-white" /> :
                   frozen ? <Snowflake className="w-3 h-3 text-sky-400" /> :
                   <Circle className="w-3 h-3 text-slate-300" />}
                </div>
                <span className="text-xs text-slate-400">{new Date(date + 'T12:00:00').toLocaleDateString('en', { weekday: 'narrow' })}</span>
              </div>
            );
          })}
        </div>

        {/* Progress to next milestone */}
        {nextMs && (
          <div className="mb-3">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span className="inline-flex items-center gap-1">Next: <WinEmoji emoji={nextMs.emoji} size={12} className="inline-block align-middle" /> {nextMs.label}</span>
              <span>{streak}/{nextMs.days} days</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((streak / nextMs.days) * 100, 100)}%` }}
                transition={{ duration: 0.8 }}
                className={`h-1.5 rounded-full bg-gradient-to-r ${habit.color}`}
              />
            </div>
          </div>
        )}

        {/* Streak freeze button */}
        {!doneToday && streak > 0 && (
          <button
            onClick={() => onFreeze(habit.key)}
            disabled={!canFreeze || freezing}
            className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all ${
              canFreeze
                ? 'bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200'
                : 'bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            {canFreeze ? `Freeze Streak (${FREEZE_COST} pts)` : `Need ${FREEZE_COST} pts to freeze`}
          </button>
        )}
      </CardContent>
    </Card>
  );
}

export default function HabitTracker() {
  const qc = useQueryClient();
  const [freezingHabit, setFreezingHabit] = useState(null);
  const [toast, setToast] = useState(null);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['activityLogs'],
    queryFn: () => base44.entities.ActivityLog.list('-activity_date', 400),
    enabled: !!user,
  });

  const { data: freezes = [] } = useQuery({
    queryKey: ['habitFreezes'],
    queryFn: () => base44.entities.HabitFreeze.list('-freeze_date', 100),
    enabled: !!user,
  });

  const { data: userProfile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
    enabled: !!user,
  });

  const handleFreeze = async (habitKey) => {
    if (!userProfile || (userProfile.points || 0) < FREEZE_COST) return;
    setFreezingHabit(habitKey);
    const today = new Date().toISOString().split('T')[0];
    await base44.entities.HabitFreeze.create({ habit_key: habitKey, freeze_date: today });
    await base44.entities.UserProfile.update(userProfile.id, { points: (userProfile.points || 0) - FREEZE_COST });
    qc.invalidateQueries({ queryKey: ['habitFreezes'] });
    qc.invalidateQueries({ queryKey: ['userProfile'] });
    setFreezingHabit(null);
    setToast(<><WinEmoji emoji="❄️" size={16} className="inline-block align-middle" /> Streak frozen for today! -50 pts</>);
    setTimeout(() => setToast(null), 3000);
  };

  // Milestone checks
  const milestoneCheck = useMemo(() => {
    if (!userProfile || !logs.length) return [];
    return HABITS.flatMap(habit => {
      const activityDates = [...new Set(
        logs.filter(l => l.activity_type === habit.activityType)
          .map(l => getLocalDate(l.activity_date || l.created_date))
      )];
      const freezeDates = freezes.filter(f => f.habit_key === habit.key).map(f => f.freeze_date);
      const streak = calcStreak(activityDates, freezeDates);
      return MILESTONES.filter(m => m.days === streak).map(m => ({ ...m, habit }));
    });
  }, [logs, freezes, userProfile]);

  // Award milestone if just reached
  React.useEffect(() => {
    if (!userProfile || !milestoneCheck.length) return;
    milestoneCheck.forEach(async (ms) => {
      const alreadyHas = userProfile.badges?.includes(ms.badge);
      if (!alreadyHas) {
        const newPoints = (userProfile.points || 0) + ms.points;
        const newBadges = [...(userProfile.badges || []), ms.badge];
        await base44.entities.UserProfile.update(userProfile.id, { points: newPoints, badges: newBadges });
        triggerXP(ms.points);
        triggerBadge({ name: ms.label, icon: ms.emoji });
        qc.invalidateQueries({ queryKey: ['userProfile'] });
      }
    });
  }, [milestoneCheck]);

  // Overall stats
  const totalStreakDays = useMemo(() => {
    if (!logs.length) return 0;
    return HABITS.reduce((sum, habit) => {
      const dates = [...new Set(
        logs.filter(l => l.activity_type === habit.activityType)
          .map(l => getLocalDate(l.activity_date || l.created_date))
      )];
      const fz = freezes.filter(f => f.habit_key === habit.key).map(f => f.freeze_date);
      return sum + calcStreak(dates, fz);
    }, 0);
  }, [logs, freezes]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50/30 to-yellow-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-28">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Habit Streaks</h1>
          <p className="text-slate-500 mt-1 text-sm">Build consistency, earn milestones</p>
        </motion.div>

        {/* Stats bar */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="mb-6">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total Streak Days', value: totalStreakDays, icon: Flame, color: 'text-orange-500' },
              { label: 'Points', value: userProfile?.points || 0, icon: Zap, color: 'text-amber-500' },
              { label: 'Badges', value: userProfile?.badges?.length || 0, icon: Trophy, color: 'text-yellow-500' },
            ].map(stat => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="border-0 shadow-md bg-white">
                  <CardContent className="p-3 text-center">
                    <Icon className={`w-5 h-5 mx-auto mb-1 ${stat.color}`} />
                    <p className="font-extrabold text-xl text-slate-800">{stat.value}</p>
                    <p className="text-xs text-slate-400 leading-tight">{stat.label}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </motion.div>

        {/* Milestone badges */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="mb-6">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Milestone Badges</p>
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
            {MILESTONES.map(ms => {
              const earned = userProfile?.badges?.includes(ms.badge);
              return (
                <div key={ms.badge} className={`flex-shrink-0 flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl border-2 transition-all ${
                  earned ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-300 shadow-md' : 'bg-white border-slate-100 opacity-60'
                }`}>
                  <WinEmoji emoji={ms.emoji} size={24} className={earned ? '' : 'grayscale opacity-40 inline-block align-middle'} />
                  <p className="text-xs font-bold text-slate-700 whitespace-nowrap">{ms.label}</p>
                  <div className="flex items-center gap-1">
                    {earned ? (
                      <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-700 border-0">Earned!</Badge>
                    ) : (
                      <span className="text-xs text-slate-400 flex items-center gap-0.5"><Lock className="w-2.5 h-2.5" /> {ms.days}d</span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500">+{ms.points} pts</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* How streak freeze works */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.16 }} className="mb-5">
          <div className="flex items-center gap-2 p-3 bg-sky-50 rounded-xl border border-sky-100">
            <Snowflake className="w-4 h-4 text-sky-500 flex-shrink-0" />
            <p className="text-xs text-sky-700">
              <strong>Streak Freeze</strong> — Spend {FREEZE_COST} pts to protect a streak on a day you can't log. One freeze per habit per day.
            </p>
          </div>
        </motion.div>

        {/* Habit rows */}
        <div className="space-y-4">
          {HABITS.map((habit, i) => (
            <motion.div key={habit.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.06 }}>
              <HabitRow
                habit={habit}
                logs={logs}
                freezes={freezes}
                userProfile={userProfile}
                onFreeze={handleFreeze}
                freezing={freezingHabit === habit.key}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-sky-600 text-white px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold z-50"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}