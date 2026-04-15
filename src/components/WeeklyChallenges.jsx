import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Zap, CheckCircle2, Lock, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, startOfWeek, addDays } from 'date-fns';
import { triggerBadge } from '@/components/BadgeUnlockToast';

// Challenge templates — new set each week based on week number
export const CHALLENGES = [
  {
    id: 'box_breathing_3',
    title: '3 Days of Box Breathing',
    description: 'Use box breathing 3 times this week',
    emoji: '🫁',
    target: 3,
    activity_type: 'coping_tool',
    tool_id: 'box-breathing',
    badge_id: 'breath_challenger',
    badge: { name: 'Breath Challenger', icon: '💨', description: 'Completed the Box Breathing weekly challenge' },
    leaves_reward: 50,
    xp_reward: 100,
    color: 'from-sky-50 to-blue-50',
    accent: 'text-sky-700',
    border: 'border-sky-200',
  },
  {
    id: 'gratitude_5',
    title: '5 Days of Gratitude Journaling',
    description: 'Practice gratitude journaling 5 times this week',
    emoji: '🙏',
    target: 5,
    activity_type: 'coping_tool',
    tool_id: 'gratitude-journaling',
    badge_id: 'gratitude_champion',
    badge: { name: 'Gratitude Champion', icon: '🌟', description: 'Completed the Gratitude Journaling weekly challenge' },
    leaves_reward: 75,
    xp_reward: 150,
    color: 'from-amber-50 to-yellow-50',
    accent: 'text-amber-700',
    border: 'border-amber-200',
  },
  {
    id: 'journal_3',
    title: '3 Journal Entries This Week',
    description: 'Write 3 journal entries this week',
    emoji: '📓',
    target: 3,
    activity_type: 'journal',
    tool_id: null,
    badge_id: 'weekly_writer_challenge',
    badge: { name: 'Weekly Wordsmith', icon: '✍️', description: 'Completed the 3-journal weekly challenge' },
    leaves_reward: 60,
    xp_reward: 120,
    color: 'from-violet-50 to-purple-50',
    accent: 'text-violet-700',
    border: 'border-violet-200',
  },
  {
    id: 'tracker_5',
    title: '5-Day Tracker Streak',
    description: 'Complete your daily tracker 5 days this week',
    emoji: '📋',
    target: 5,
    activity_type: 'daily_tracker',
    tool_id: null,
    badge_id: 'tracker_challenger',
    badge: { name: 'Tracker Champion', icon: '📊', description: 'Completed the 5-day tracker weekly challenge' },
    leaves_reward: 80,
    xp_reward: 160,
    color: 'from-teal-50 to-emerald-50',
    accent: 'text-teal-700',
    border: 'border-teal-200',
  },
  {
    id: 'coping_4',
    title: '4 Coping Tool Sessions',
    description: 'Use any coping tool 4 times this week',
    emoji: '🧠',
    target: 4,
    activity_type: 'coping_tool',
    tool_id: null,
    badge_id: 'coping_challenger',
    badge: { name: 'Coping Master', icon: '🌿', description: 'Completed the 4-coping-tool weekly challenge' },
    leaves_reward: 65,
    xp_reward: 130,
    color: 'from-green-50 to-lime-50',
    accent: 'text-green-700',
    border: 'border-green-200',
  },
];

// Pick 3 challenges per week deterministically by week number
function getChallengesForWeek(weekStart) {
  const weekNum = Math.floor(new Date(weekStart).getTime() / (7 * 24 * 60 * 60 * 1000));
  const indices = [];
  let i = weekNum;
  while (indices.length < 3) {
    indices.push(i % CHALLENGES.length);
    i++;
  }
  return [...new Set(indices)].slice(0, 3).map(idx => CHALLENGES[idx]);
}

export default function WeeklyChallenges({ activityLogs = [], toolRatings = [] }) {
  const queryClient = useQueryClient();
  const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const weekEnd = format(addDays(new Date(weekStart), 6), 'yyyy-MM-dd');
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const weekChallenges = getChallengesForWeek(weekStart);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false
  });

  const { data: myChallenges = [], isLoading } = useQuery({
    queryKey: ['weeklyChallenges', weekStart],
    queryFn: () => base44.entities.WeeklyChallenge.filter({ week_start: weekStart }),
    enabled: !!user
  });

  const joinMutation = useMutation({
    mutationFn: (challengeId) =>
      base44.entities.WeeklyChallenge.create({
        challenge_id: challengeId,
        week_start: weekStart,
        progress: 0,
        completed: false,
        reward_claimed: false,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['weeklyChallenges', weekStart] })
  });

  const claimMutation = useMutation({
    mutationFn: async (challengeRecord) => {
      const challenge = CHALLENGES.find(c => c.id === challengeRecord.challenge_id);
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const profile = profiles[0];
      await Promise.all([
        base44.entities.WeeklyChallenge.update(challengeRecord.id, { reward_claimed: true }),
        base44.entities.UserProfile.update(profile.id, {
          points: (profile.points || 0) + challenge.xp_reward,
          leaves: (profile.leaves || 0) + challenge.leaves_reward,
          badges: [...(profile.badges || []), challenge.badge_id],
        }),
        base44.entities.ActivityLog.create({
          activity_type: 'streak_complete',
          points_earned: challenge.xp_reward,
          activity_date: new Date().toISOString(),
        }),
      ]);
      triggerBadge(challenge.badge);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weeklyChallenges', weekStart] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      queryClient.invalidateQueries({ queryKey: ['activityLogs'] });
    }
  });

  // Calculate real-time progress for a challenge based on activity logs / tool ratings this week
  const getProgress = (challenge, joinedRecord) => {
    const weekLogs = activityLogs.filter(l => {
      const d = (l.activity_date || l.created_date || '').substring(0, 10);
      return d >= weekStart && d <= weekEnd;
    });

    if (challenge.activity_type === 'coping_tool' && challenge.tool_id) {
      // Count tool ratings created this week for specific tool
      const weekRatings = toolRatings.filter(r => {
        const d = (r.created_date || '').substring(0, 10);
        return r.tool_id === challenge.tool_id && d >= weekStart && d <= weekEnd;
      });
      return Math.min(weekRatings.length, challenge.target);
    }

    const matching = weekLogs.filter(l => l.activity_type === challenge.activity_type);
    // Deduplicate by day
    const days = new Set(matching.map(l => (l.activity_date || l.created_date || '').substring(0, 10)));
    return Math.min(days.size, challenge.target);
  };

  // Sync progress and auto-complete in the DB
  useEffect(() => {
    if (!user || myChallenges.length === 0) return;
    myChallenges.forEach(async (record) => {
      const challenge = CHALLENGES.find(c => c.id === record.challenge_id);
      if (!challenge || record.reward_claimed) return;
      const realProgress = getProgress(challenge, record);
      const isComplete = realProgress >= challenge.target;
      if (realProgress !== record.progress || (isComplete && !record.completed)) {
        base44.entities.WeeklyChallenge.update(record.id, {
          progress: realProgress,
          completed: isComplete,
        }).then(() => queryClient.invalidateQueries({ queryKey: ['weeklyChallenges', weekStart] }));
      }
    });
  }, [activityLogs, toolRatings, myChallenges.length]);

  const getJoined = (challengeId) => myChallenges.find(c => c.challenge_id === challengeId);

  return (
    <Card className="border-0 shadow-lg overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            <span className="font-bold text-sm">Weekly Challenges</span>
          </div>
          <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
            {myChallenges.filter(c => c.completed).length}/{weekChallenges.length} done
          </span>
        </div>
        <p className="text-white/70 text-xs mt-1">Earn exclusive badges + 🍃 leaves</p>
      </div>

      <div className="p-3 bg-white space-y-3">
        {weekChallenges.map((challenge, i) => {
          const joined = getJoined(challenge.id);
          const progress = joined ? getProgress(challenge, joined) : 0;
          const pct = Math.min((progress / challenge.target) * 100, 100);
          const isComplete = progress >= challenge.target;
          const claimed = joined?.reward_claimed;

          return (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className={`rounded-xl border p-3 bg-gradient-to-r ${challenge.color} ${challenge.border}`}>
                <div className="flex items-start gap-3">
                  <span className="text-2xl mt-0.5">{challenge.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm font-semibold ${challenge.accent} leading-tight`}>{challenge.title}</p>
                      {claimed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                      ) : !joined ? (
                        <Button
                          size="sm"
                          className="h-7 text-xs px-3 flex-shrink-0"
                          onClick={() => joinMutation.mutate(challenge.id)}
                          disabled={joinMutation.isPending}
                        >
                          <Plus className="w-3 h-3 mr-1" />Join
                        </Button>
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{challenge.description}</p>

                    {joined && (
                      <>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 bg-white/60 rounded-full h-1.5">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.6 }}
                              className={`h-full rounded-full ${isComplete ? 'bg-green-500' : 'bg-indigo-400'}`}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-600 flex-shrink-0">{progress}/{challenge.target}</span>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between">
                          <span className="text-xs text-slate-500">
                            🏅 {challenge.badge.name} · 🍃 {challenge.leaves_reward} · ⭐ {challenge.xp_reward} XP
                          </span>
                          {isComplete && !claimed && (
                            <Button
                              size="sm"
                              className="h-6 text-xs px-2 bg-green-500 hover:bg-green-600"
                              onClick={() => claimMutation.mutate(joined)}
                              disabled={claimMutation.isPending}
                            >
                              Claim!
                            </Button>
                          )}
                        </div>
                      </>
                    )}

                    {!joined && (
                      <div className="mt-1 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-slate-400" />
                        <span className="text-xs text-slate-400">
                          🏅 {challenge.badge.name} · 🍃 {challenge.leaves_reward} leaves on completion
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}