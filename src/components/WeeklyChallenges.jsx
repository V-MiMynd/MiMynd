import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Zap, CheckCircle2, Lock, Plus, Wind, Moon, BookOpen, ClipboardList, Brain, Award } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, startOfWeek, addDays } from 'date-fns';
import { triggerBadge } from '@/components/BadgeUnlockToast';
import { addBiomeCurrency } from '@/lib/biomeCurrency';

// Challenge templates — new set each week based on week number
export const CHALLENGES = [
  {
    id: 'box_breathing_3',
    title: '3 Days of Box Breathing',
    description: 'Use box breathing 3 times this week',
    Icon: Wind,
    target: 3,
    activity_type: 'coping_tool',
    tool_id: 'box-breathing',
    badge_id: 'breath_challenger',
    badge: { name: 'Breath Challenger', Icon: Wind, icon: '💨', description: 'Completed the Box Breathing weekly challenge' },
    leaves_reward: 50,
    xp_reward: 100,
  },
  {
    id: 'sleep_tracker_5',
    title: '5 Nights of Sleep Tracking',
    description: 'Log your sleep 5 times this week',
    Icon: Moon,
    target: 5,
    activity_type: 'sleep_log',
    tool_id: null,
    badge_id: 'sleep_tracker_champion',
    badge: { name: 'Sleep Champion', Icon: Moon, icon: '🌙', description: 'Completed the 5-night sleep tracking challenge' },
    leaves_reward: 75,
    xp_reward: 150,
  },
  {
    id: 'journal_3',
    title: '3 Journal Entries This Week',
    description: 'Write 3 journal entries this week',
    Icon: BookOpen,
    target: 3,
    activity_type: 'journal',
    tool_id: null,
    badge_id: 'weekly_writer_challenge',
    badge: { name: 'Weekly Wordsmith', Icon: BookOpen, icon: '✍️', description: 'Completed the 3-journal weekly challenge' },
    leaves_reward: 60,
    xp_reward: 120,
  },
  {
    id: 'tracker_5',
    title: '5-Day Tracker Streak',
    description: 'Complete your daily tracker 5 days this week',
    Icon: ClipboardList,
    target: 5,
    activity_type: 'daily_tracker',
    tool_id: null,
    badge_id: 'tracker_challenger',
    badge: { name: 'Tracker Champion', Icon: ClipboardList, icon: '📊', description: 'Completed the 5-day tracker weekly challenge' },
    leaves_reward: 80,
    xp_reward: 160,
  },
  {
    id: 'coping_4',
    title: '4 Coping Tool Sessions',
    description: 'Use any coping tool 4 times this week',
    Icon: Brain,
    target: 4,
    activity_type: 'coping_tool',
    tool_id: null,
    badge_id: 'coping_challenger',
    badge: { name: 'Coping Master', Icon: Brain, icon: '🌿', description: 'Completed the 4-coping-tool weekly challenge' },
    leaves_reward: 65,
    xp_reward: 130,
  },
];

// Pick 3 challenges per week deterministically by week number
function getChallengesForWeek(weekStart) {
  const weekNum = Math.floor(new Date(weekStart).getTime() / (7 * 24 * 60 * 60 * 1000));
  const seen = new Set();
  const result = [];
  let i = weekNum;
  while (result.length < 3) {
    const idx = i % CHALLENGES.length;
    if (!seen.has(idx)) {
      seen.add(idx);
      result.push(CHALLENGES[idx]);
    }
    i++;
    if (i - weekNum > CHALLENGES.length * 2) break; // safety
  }
  return result;
}

export default function WeeklyChallenges({ activityLogs = [], toolRatings = [], sleepLogs = [], journals = [], dailyTrackers = [] }) {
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
    queryFn: () => base44.entities.WeeklyChallenge.filter({ created_by: user.email, week_start: weekStart }),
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
          balances: addBiomeCurrency(profile, challenge.leaves_reward).balances,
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

  // Calculate real-time progress for a challenge from the actual source records
  // (journals, daily trackers, sleep logs, coping sessions) created this week —
  // not from ActivityLog entries, which most flows don't write.
  const getProgress = (challenge) => {
    // Normalize any date value to a LOCAL yyyy-MM-dd string so the comparison
    // matches the local week boundaries (weekStart/weekEnd are local dates).
    // Plain date strings ("yyyy-MM-dd") pass through; ISO timestamps
    // (e.g. created_date "2026-09-05T04:00:00Z") are converted to the user's
    // local day — otherwise an evening activity lands on the next UTC day and
    // can slip out of the current week entirely.
    const toLocalDay = (val) => {
      if (!val) return '';
      const s = String(val);
      if (s.length === 10) return s;
      const d = new Date(s);
      if (isNaN(d.getTime())) return s.substring(0, 10);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };
    const inWeek = (dStr) => {
      const d = toLocalDay(dStr);
      return d >= weekStart && d <= weekEnd;
    };

    if (challenge.activity_type === 'journal') {
      const weekJournals = journals.filter(j => inWeek(j.created_date));
      return Math.min(weekJournals.length, challenge.target);
    }

    if (challenge.activity_type === 'daily_tracker') {
      const weekTrackers = dailyTrackers.filter(t => inWeek(t.date || t.created_date));
      return Math.min(weekTrackers.length, challenge.target);
    }

    if (challenge.activity_type === 'sleep_log') {
      const weekSleepLogs = sleepLogs.filter(l => inWeek(l.date || l.created_date));
      return Math.min(weekSleepLogs.length, challenge.target);
    }

    if (challenge.activity_type === 'coping_tool') {
      // CopingToolRunner writes an ActivityLog (activity_type 'coping_tool',
      // reference_id = tool id) for every session — count those this week.
      const weekCoping = activityLogs.filter(l =>
        l.activity_type === 'coping_tool' && inWeek(l.activity_date || l.created_date)
      );
      const matched = challenge.tool_id
        ? weekCoping.filter(l => l.reference_id === challenge.tool_id)
        : weekCoping;
      return Math.min(matched.length, challenge.target);
    }

    return 0;
  };

  // Sync progress and auto-complete in the DB
  useEffect(() => {
    if (!user || myChallenges.length === 0) return;
    // On first mount the source arrays are still loading (empty). Don't let
    // that empty state wipe real stored progress back to 0 — wait until at
    // least one source array has loaded before syncing.
    const sourceLoaded = activityLogs.length > 0 || journals.length > 0 || dailyTrackers.length > 0 || sleepLogs.length > 0;
    myChallenges.forEach(async (record) => {
      const challenge = CHALLENGES.find(c => c.id === record.challenge_id);
      if (!challenge || record.reward_claimed) return;
      const realProgress = getProgress(challenge, record);
      const isComplete = realProgress >= challenge.target;
      if (!sourceLoaded && realProgress === 0 && record.progress > 0) return;
      if (realProgress !== record.progress || (isComplete && !record.completed)) {
        base44.entities.WeeklyChallenge.update(record.id, {
          progress: realProgress,
          completed: isComplete,
        }).then(() => queryClient.invalidateQueries({ queryKey: ['weeklyChallenges', weekStart] }));
      }
    });
  }, [JSON.stringify(activityLogs.map(l => l.id)), JSON.stringify(sleepLogs.map(s => s.id)), JSON.stringify(journals.map(j => j.id)), JSON.stringify(dailyTrackers.map(t => t.id)), myChallenges.length]);

  const getJoined = (challengeId) => myChallenges.find(c => c.challenge_id === challengeId);

  // Real-time "done" count — reflects completion the moment the last required
  // activity is logged, instead of waiting on the DB `completed` flag to sync.
  const doneCount = weekChallenges.filter(ch => {
    const joined = getJoined(ch.id);
    return joined && getProgress(ch) >= ch.target;
  }).length;

  return (
    <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-md">
      <div className="p-4 bg-gradient-to-r from-primary to-primary/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary-foreground" />
            <span className="font-bold text-sm text-primary-foreground">Weekly Challenges</span>
          </div>
          <span className="text-xs bg-white/20 text-primary-foreground px-2 py-0.5 rounded-full font-bold">
            {doneCount}/{weekChallenges.length} done
          </span>
        </div>
        <p className="text-primary-foreground/70 text-xs mt-1">Earn exclusive badges + rewards</p>
      </div>

      <div className="p-3 space-y-3">
        {weekChallenges.filter(Boolean).map((challenge, i) => {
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
              <div className={`rounded-xl border p-3 ${claimed ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-start gap-3">
                  <challenge.Icon className="w-6 h-6 mt-0.5 flex-shrink-0 text-primary" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800 leading-tight">{challenge.title}</p>
                      {claimed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                      ) : !joined ? (
                        <Button
                          size="sm"
                          className="h-7 text-xs px-3 flex-shrink-0 bg-violet-600 hover:bg-violet-500 text-white border-0"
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
                          <div className="flex-1 bg-slate-200 rounded-full h-1.5">
                             <motion.div
                               initial={{ width: 0 }}
                               animate={{ width: `${pct}%` }}
                               transition={{ duration: 0.6 }}
                               className={`h-full rounded-full ${isComplete ? 'bg-emerald-400' : 'bg-violet-400'}`}
                             />
                           </div>
                           <span className="text-xs font-bold text-slate-600 flex-shrink-0">{progress}/{challenge.target}</span>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between">
                          <span className="text-xs text-slate-500">
                            <Award className="inline w-3 h-3 mr-0.5" /> {challenge.badge.name} · +{challenge.leaves_reward} · <Zap className="inline w-3 h-3 mr-0.5" /> {challenge.xp_reward} XP
                          </span>
                          {isComplete && !claimed && (
                            <Button
                              size="sm"
                              className="h-6 text-xs px-2 bg-emerald-500 hover:bg-emerald-400 border-0"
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
                          <Award className="inline w-3 h-3 mr-0.5" /> {challenge.badge.name} · +{challenge.leaves_reward} on completion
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
    </div>
  );
}