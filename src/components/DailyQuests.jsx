import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Circle, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';

const QUESTS = [
  { id: 'tracker', label: 'Complete Daily Tracker', emoji: '📋', xp: 50, page: 'Feelings', activity: 'daily_tracker' },
  { id: 'coping', label: 'Try a Coping Tool', emoji: '🧠', xp: 30, page: 'CopingMechanisms', activity: 'coping_tool' },
  { id: 'journal', label: 'Write a Journal Entry', emoji: '📓', xp: 40, page: 'Feelings', activity: 'journal' },
  { id: 'study', label: 'Read a Study Article', emoji: '📚', xp: 20, page: 'Studies', activity: 'study_read' },
];

export default function DailyQuests({ activityLogs = [] }) {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false
  });
  // Use both activity_date and created_date to find today's logs (some entries only have created_date)
  const todayLogs = activityLogs.filter(l => {
    const d = (l.activity_date || l.created_date || '').substring(0, 10);
    return d === todayStr;
  });

  const completed = QUESTS.filter(q =>
    todayLogs.some(l => l.activity_type === q.activity)
  );
  const completedCount = completed.length;
  const totalXP = completed.reduce((s, q) => s + q.xp, 0);
  const allDone = completedCount === QUESTS.length;

  // Award 50XP bonus once per day when all quests are complete
  useEffect(() => {
    if (!allDone || !user) return;
    const bonusKey = `quest_bonus_${todayStr}_${user.email}`;
    if (localStorage.getItem(bonusKey)) return;
    localStorage.setItem(bonusKey, '1');
    (async () => {
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      if (profiles.length > 0) {
        await Promise.all([
          base44.entities.ActivityLog.create({
            activity_type: 'streak_complete',
            points_earned: 50,
            activity_date: new Date().toISOString()
          }),
          base44.entities.UserProfile.update(profiles[0].id, {
            points: (profiles[0].points || 0) + 50,
            leaves: (profiles[0].leaves || 0) + 30
          })
        ]);
        queryClient.invalidateQueries({ queryKey: ['userProfile'] });
        queryClient.invalidateQueries({ queryKey: ['activityLogs'] });
      }
    })();
  }, [allDone, user, todayStr]);

  return (
    <Card className="border-0 shadow-lg overflow-hidden">
      <div className={`p-4 bg-primary`}>
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            <span className="font-bold text-sm">Daily Quests</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium bg-white/20 px-2 py-0.5 rounded-full">
              +{totalXP} XP earned
            </span>
            <span className="text-xs font-bold">{completedCount}/{QUESTS.length}</span>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-2 bg-white/20 rounded-full h-1.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(completedCount / QUESTS.length) * 100}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full bg-white rounded-full"
          />
        </div>
      </div>
      <CardContent className="p-3 bg-white space-y-2">
        {QUESTS.map((quest, i) => {
          const done = todayLogs.some(l => l.activity_type === quest.activity);
          return (
            <motion.div
              key={quest.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <Link to={createPageUrl(quest.page)}>
                <div className={`flex items-center gap-3 p-2.5 rounded-xl transition-all ${done ? 'bg-green-50' : 'bg-slate-50 hover:bg-violet-50'}`}>
                  <span className="text-xl">{quest.emoji}</span>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${done ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                      {quest.label}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${done ? 'text-green-500' : 'text-violet-500'}`}>+{quest.xp} XP</span>
                    {done
                      ? <CheckCircle2 className="w-5 h-5 text-green-500" />
                      : <Circle className="w-5 h-5 text-slate-300" />
                    }
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
        {allDone && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-3 bg-gradient-to-r from-sky-50 to-blue-50 rounded-xl border border-sky-200"
          >
            <p className="text-sm font-bold text-blue-600">🎉 All quests complete!</p>
            <p className="text-xs text-blue-500 mt-0.5">+50 XP & 🍃 30 leaves bonus awarded! Come back tomorrow for new quests.</p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}