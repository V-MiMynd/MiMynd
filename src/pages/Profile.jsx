import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  User, 
  Award, 
  Flame, 
  TrendingDown, 
  TrendingUp,
  LogOut,
  Edit2,
  Save,
  Trophy,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import BadgeUnlockToast, { triggerBadge } from '@/components/BadgeUnlockToast';
import XPPopup from '@/components/XPPopup';

const BADGES = {
  'first_flight': { name: 'First Flight', icon: '🕊️', description: 'First login', requirement: 'auto' },
  'first_track': { name: 'First Steps', icon: '👣', description: 'First daily tracker', requirement: 'daily_tracker', count: 1 },
  'week_warrior': { name: 'Week Warrior', icon: '🗓️', description: '7 daily trackers done', requirement: 'daily_tracker', count: 7 },
  'feather_finder': { name: 'Feather Finder', icon: '🪶', description: 'Read 1 study', requirement: 'study_read', count: 1 },
  'steady_wings': { name: 'Steady Wings', icon: '🦅', description: '7-day streak', requirement: 'streak', count: 7 },
  'dedication_dove': { name: 'Dedication Dove', icon: '🕊️', description: '30-day streak', requirement: 'streak', count: 30 },
  'sky_scholar': { name: 'Sky Scholar', icon: '📚', description: '25 studies read', requirement: 'study_read', count: 25 },
  'wisdom_wing': { name: 'Wisdom Wing', icon: '📖', description: '50 studies read', requirement: 'study_read', count: 50 },
  'calm_navigator': { name: 'Calm Navigator', icon: '🧘', description: '10 coping tools tried', requirement: 'coping_tool', count: 10 },
  'nest_builder': { name: 'Nest Builder', icon: '🏡', description: '30 journal entries', requirement: 'journal', count: 30 },
  'wind_rider': { name: 'Wind Rider', icon: '🌬️', description: '50 coping tools tried', requirement: 'coping_tool', count: 50 },
  'ice_feather': { name: 'Ice Feather', icon: '❄️', description: 'Temperature reset 5 times', requirement: 'tool_specific', toolId: 'tipp-skills', count: 5 },
  'value_flyer': { name: 'Value Flyer', icon: '🎯', description: 'Worst-Best-Likely 10 times', requirement: 'tool_specific', toolId: 'worst-best-likely', count: 10 },
  'brave_beak': { name: 'Brave Beak', icon: '🦜', description: 'Named emotions 20 times', requirement: 'tool_specific', toolId: 'name-it-tame-it', count: 20 },
  'kind_wings': { name: 'Kind Wings', icon: '💝', description: 'Self-compassion 10 times', requirement: 'tool_specific', toolId: 'self-compassion-break', count: 10 },
  'social_sparrow': { name: 'Social Sparrow', icon: '🐦', description: '10 micro-connections', requirement: 'tool_specific', toolId: 'micro-connections', count: 10 },
  'golden_feather': { name: 'Golden Feather', icon: '✨', description: '1000 points earned', requirement: 'points', count: 1000 },
  'diamond_wings': { name: 'Diamond Wings', icon: '💎', description: '5000 points earned', requirement: 'points', count: 5000 },
  'tracker_champion': { name: 'Tracker Champion', icon: '📊', description: '50 daily trackers', requirement: 'daily_tracker', count: 50 },
  'journal_master': { name: 'Journal Master', icon: '✍️', description: '100 journal entries', requirement: 'journal', count: 100 },
  'cloud_breaker': { name: 'Cloud Breaker', icon: '⛅', description: 'Improved burnout score', requirement: 'burnout_improvement' },
  'year_in_flight': { name: 'Year in Flight', icon: '🎂', description: '1 year using the app', requirement: 'account_age', count: 365 },
  'first_coper': { name: 'First Coper', icon: '🌱', description: 'First coping tool tried', requirement: 'coping_tool', count: 1 },
  'coping_pro': { name: 'Coping Pro', icon: '🌿', description: '25 coping tools tried', requirement: 'coping_tool', count: 25 },
  'first_journal': { name: 'Dear Diary', icon: '📓', description: 'First journal entry', requirement: 'journal', count: 1 },
  'week_journal': { name: 'Weekly Writer', icon: '✏️', description: '7 journal entries', requirement: 'journal', count: 7 },
  'bookworm': { name: 'Bookworm', icon: '🐛', description: '10 studies read', requirement: 'study_read', count: 10 },
  'streak_3': { name: 'Hat Trick', icon: '🎩', description: '3-day streak', requirement: 'streak', count: 3 },
  'mood_master': { name: 'Mood Master', icon: '🎭', description: '50 mood check-ins', requirement: 'daily_tracker', count: 50 },
  'hundred_club': { name: '100 Club', icon: '💯', description: '100 points earned', requirement: 'points', count: 100 },
  'social_butterfly': { name: 'Social Butterfly', icon: '🦋', description: '5 micro-connections', requirement: 'tool_specific', toolId: 'micro-connections', count: 5 },
  'breath_master': { name: 'Breath Master', icon: '💨', description: 'Box breathing 10 times', requirement: 'tool_specific', toolId: 'box-breathing', count: 10 },
  'nature_lover': { name: 'Nature Lover', icon: '🌿', description: 'Get Outside 5 times', requirement: 'tool_specific', toolId: 'get-outside', count: 5 },
  'gratitude_guru': { name: 'Gratitude Guru', icon: '🙏', description: 'Gratitude journaling 5 times', requirement: 'tool_specific', toolId: 'gratitude-journaling', count: 5 },
  'streak_14': { name: 'Fortnight Force', icon: '🌙', description: '14-day streak', requirement: 'streak', count: 14 },
  'streak_21': { name: 'Triple Week', icon: '🌟', description: '21-day streak', requirement: 'streak', count: 21 },
  'streak_60': { name: 'Two Months Strong', icon: '🏆', description: '60-day streak', requirement: 'streak', count: 60 },
  'five_hundred': { name: 'High Flyer', icon: '🚀', description: '500 points earned', requirement: 'points', count: 500 },
  'two_thousand': { name: 'Sky High', icon: '☁️', description: '2000 points earned', requirement: 'points', count: 2000 },
  'platinum_wings': { name: 'Platinum Wings', icon: '🌈', description: '10000 points earned', requirement: 'points', count: 10000 },
  'deep_breather': { name: 'Deep Breather', icon: '🫁', description: '4-7-8 breathing 5 times', requirement: 'tool_specific', toolId: '4-7-8-breathing', count: 5 },
  'belly_breath': { name: 'Belly Breather', icon: '🌊', description: 'Belly breathing 5 times', requirement: 'tool_specific', toolId: 'bhf-breathing', count: 5 },
  'muscle_master': { name: 'Muscle Master', icon: '💪', description: 'PMR 5 times', requirement: 'tool_specific', toolId: 'progressive-relaxation', count: 5 },
  'grounded': { name: 'Grounded', icon: '🌍', description: '5-4-3-2-1 grounding 5 times', requirement: 'tool_specific', toolId: '5-4-3-2-1-grounding', count: 5 },
  'affirmation_seeker': { name: 'Affirmation Seeker', icon: '🌺', description: 'Affirmations 5 times', requirement: 'tool_specific', toolId: 'positive-affirmations', count: 5 },
  'zen_master': { name: 'Zen Master', icon: '🧘', description: 'Meditation 10 times', requirement: 'tool_specific', toolId: 'meditation-mindfulness', count: 10 },
  'move_it': { name: 'Move It!', icon: '🏃', description: 'Movement 5 times', requirement: 'tool_specific', toolId: 'movement-boost', count: 5 },
  'outdoor_explorer': { name: 'Outdoor Explorer', icon: '🌳', description: 'Get Outside 10 times', requirement: 'tool_specific', toolId: 'get-outside', count: 10 },
  'scent_seeker': { name: 'Scent Seeker', icon: '🌸', description: 'Aromatherapy 3 times', requirement: 'tool_specific', toolId: 'aromatherapy', count: 3 },
  'helper_heart': { name: 'Helper Heart', icon: '❤️', description: 'Helped someone 3 times', requirement: 'tool_specific', toolId: 'volunteering-mood', count: 3 },
  'laugh_lover': { name: 'Laugh Lover', icon: '😂', description: 'Laughter therapy 5 times', requirement: 'tool_specific', toolId: 'laughter-therapy', count: 5 },
  'sleep_sage': { name: 'Sleep Sage', icon: '😴', description: 'Sleep hygiene 3 times', requirement: 'tool_specific', toolId: 'sleep-hygiene', count: 3 },
  'coping_legend': { name: 'Coping Legend', icon: '🦁', description: '100 coping tools tried', requirement: 'coping_tool', count: 100 },
  'study_5': { name: 'Study Buddy', icon: '📝', description: '5 studies read', requirement: 'study_read', count: 5 },
  'detox_hero': { name: 'Detox Hero', icon: '📵', description: 'Tech detox 3 times', requirement: 'tool_specific', toolId: 'digital-detox', count: 3 },
};

const LEVELS = [
  { level: 1, minPoints: 0, name: 'Fledgling', emoji: '🐣' },
  { level: 2, minPoints: 100, name: 'Nestling', emoji: '🐥' },
  { level: 3, minPoints: 300, name: 'Sparrow', emoji: '🐦' },
  { level: 4, minPoints: 600, name: 'Robin', emoji: '🐦' },
  { level: 5, minPoints: 1000, name: 'Cardinal', emoji: '🦜' },
  { level: 6, minPoints: 1500, name: 'Falcon', emoji: '🦅' },
  { level: 7, minPoints: 2500, name: 'Hawk', emoji: '🦅' },
  { level: 8, minPoints: 4000, name: 'Eagle', emoji: '🦅' },
  { level: 9, minPoints: 6000, name: 'Phoenix', emoji: '🔥' },
  { level: 10, minPoints: 10000, name: 'Legend', emoji: '👑' }
];

function getLevelInfo(points) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (points >= LEVELS[i].minPoints) {
      const nextLevel = LEVELS[i + 1];
      return {
        ...LEVELS[i],
        nextLevel: nextLevel,
        progress: nextLevel ? ((points - LEVELS[i].minPoints) / (nextLevel.minPoints - LEVELS[i].minPoints)) * 100 : 100
      };
    }
  }
  return { ...LEVELS[0], nextLevel: LEVELS[1], progress: 0 };
}

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [badgesExpanded, setBadgesExpanded] = useState(false);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: userProfile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      if (profiles.length > 0) return profiles[0];
      
      const newProfile = await base44.entities.UserProfile.create({
        username: `User${Math.floor(Math.random() * 10000)}`,
        points: 0,
        current_streak: 0,
        longest_streak: 0,
        badges: ['first_flight'],
        profile_pic_level: 1
      });
      return newProfile;
    },
    enabled: !!user
  });

  const { data: dailyTrackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.list('-date', 100)
  });

  const { data: activityLogs = [] } = useQuery({
    queryKey: ['activityLogs'],
    queryFn: () => base44.entities.ActivityLog.filter({ created_by: user?.email }),
    enabled: !!user
  });

  const { data: toolRatings = [] } = useQuery({
    queryKey: ['copingToolRatings'],
    queryFn: () => base44.entities.CopingToolRating.filter({ created_by: user?.email }),
    enabled: !!user
  });

  const prevLevelRef = useRef(null);

  const updateProfile = useMutation({
    mutationFn: (data) => base44.entities.UserProfile.update(userProfile.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      setIsEditing(false);
    }
  });

  // Confetti on level-up
  useEffect(() => {
    if (!userProfile) return;
    const currentLevel = getLevelInfo(userProfile.points).level;
    if (prevLevelRef.current !== null && currentLevel > prevLevelRef.current) {
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.5 }, colors: ['#818cf8', '#34d399', '#fbbf24', '#f472b6', '#60a5fa'] });
    }
    prevLevelRef.current = currentLevel;
  }, [userProfile?.points]);

  // Check and award badges automatically
  React.useEffect(() => {
    if (!userProfile || !activityLogs || !user) return;

    const earnedBadges = [...(userProfile.badges || [])];
    let badgesChanged = false;

    // Check each badge requirement
    Object.entries(BADGES).forEach(([badgeId, badge]) => {
      if (earnedBadges.includes(badgeId)) return; // Already earned

      let shouldAward = false;

      switch (badge.requirement) {
        case 'auto':
          shouldAward = true;
          break;
        case 'points':
          shouldAward = userProfile.points >= badge.count;
          break;
        case 'streak':
          shouldAward = userProfile.current_streak >= badge.count;
          break;
        case 'study_read':
          shouldAward = activityLogs.filter(l => l.activity_type === 'study_read').length >= badge.count;
          break;
        case 'journal':
          shouldAward = activityLogs.filter(l => l.activity_type === 'journal').length >= badge.count;
          break;
        case 'coping_tool':
          shouldAward = activityLogs.filter(l => l.activity_type === 'coping_tool').length >= badge.count;
          break;
        case 'daily_tracker':
          shouldAward = activityLogs.filter(l => l.activity_type === 'daily_tracker').length >= badge.count;
          break;
        case 'tool_specific':
          shouldAward = toolRatings.filter(r => r.tool_id === badge.toolId).length >= badge.count;
          break;
        case 'account_age':
          const daysSinceCreation = Math.floor((Date.now() - new Date(user.created_date).getTime()) / (1000 * 60 * 60 * 24));
          shouldAward = daysSinceCreation >= badge.count;
          break;
      }

      if (shouldAward) {
        earnedBadges.push(badgeId);
        badgesChanged = true;
        // Fire badge notification
        triggerBadge(badge);
      }
    });

    if (badgesChanged) {
      updateProfile.mutate({ badges: earnedBadges });
    }
  }, [userProfile, activityLogs, toolRatings, user]);

  const handleSaveUsername = () => {
    if (username.trim()) {
      updateProfile.mutate({ username: username.trim() });
    }
  };

  const handleVolunteerToggle = (checked) => {
    updateProfile.mutate({ peer_volunteer_interested: checked });
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const calculateBurnoutTrend = () => {
    if (dailyTrackers.length < 3) return null;
    
    const recent = dailyTrackers.slice(0, 3);
    const older = dailyTrackers.slice(3, 6);
    
    if (older.length === 0) return null;
    
    const recentAvg = recent.reduce((sum, t) => sum + ((t.pressure_score * 2 - t.mood_score) / 2), 0) / recent.length;
    const olderAvg = older.reduce((sum, t) => sum + ((t.pressure_score * 2 - t.mood_score) / 2), 0) / older.length;
    
    const change = recentAvg - olderAvg;
    
    if (change < -1) return { direction: 'improving', text: 'Getting Better', icon: TrendingDown, color: 'text-green-600' };
    if (change > 1) return { direction: 'worsening', text: 'Needs Attention', icon: TrendingUp, color: 'text-red-600' };
    return { direction: 'stable', text: 'Stable', icon: TrendingUp, color: 'text-slate-600' };
  };

  const burnoutTrend = calculateBurnoutTrend();

  const levelInfo = userProfile ? getLevelInfo(userProfile.points) : null;

  if (!user || !userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-sage-50/30 to-purple-50/20 flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-sage-50/30 to-purple-50/20">
      <BadgeUnlockToast />
      <XPPopup />
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
          <p className="text-slate-500 mt-1">Your journey at a glance</p>
        </motion.div>

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 shadow-xl bg-gradient-to-br from-sage-400 to-sage-600 mb-6">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-4xl">
                    {levelInfo?.emoji}
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-green-400 text-green-900 text-xs font-bold rounded-full w-7 h-7 flex items-center justify-center border-2 border-white">
                    {levelInfo?.level}
                  </div>
                </div>
                <div className="flex-1">
                  {isEditing ? (
                    <div className="flex gap-2">
                      <Input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder={userProfile.username}
                        className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                      />
                      <Button
                        size="icon"
                        onClick={handleSaveUsername}
                        className="bg-white/20 hover:bg-white/30"
                      >
                        <Save className="w-4 h-4 text-white" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-bold text-white">{userProfile.username}</h2>
                      <button onClick={() => setIsEditing(true)} className="text-white/70 hover:text-white">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <div className="mt-2">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sage-100 text-xs">{levelInfo?.name}</p>
                      {levelInfo?.nextLevel && (
                        <p className="text-sage-100 text-xs">Level {levelInfo.nextLevel.level}</p>
                      )}
                    </div>
                    <div className="w-full bg-sage-700 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${levelInfo?.progress || 0}%` }}
                        transition={{ duration: 1 }}
                        className="h-2 rounded-full bg-gradient-to-r from-green-400 to-emerald-500"
                      />
                    </div>
                    {levelInfo?.nextLevel && (
                      <p className="text-sage-200 text-xs mt-1">
                        {levelInfo.nextLevel.minPoints - userProfile.points} points to next level
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-0 shadow-md bg-gradient-to-br from-green-400 to-emerald-500">
              <CardContent className="p-4 text-center">
                <Flame className="w-8 h-8 text-white mx-auto mb-2" />
                <p className="text-3xl font-bold text-white">{userProfile.current_streak}</p>
                <p className="text-xs text-white/80">Day Streak</p>
                <p className="text-xs text-white/60 mt-1">Best: {userProfile.longest_streak}</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="border-0 shadow-md bg-gradient-to-br from-blue-400 to-blue-600">
              <CardContent className="p-4 text-center">
                <Sparkles className="w-8 h-8 text-white mx-auto mb-2" />
                <p className="text-3xl font-bold text-white">{userProfile.points}</p>
                <p className="text-xs text-white/80">Total Points</p>
                <p className="text-xs text-white/60 mt-1">{levelInfo?.name}</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Burnout Trend */}
        {burnoutTrend && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6"
          >
            <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Burnout Trend</p>
                    <p className={`text-lg font-bold ${burnoutTrend.color}`}>{burnoutTrend.text}</p>
                  </div>
                  <burnoutTrend.icon className={`w-8 h-8 ${burnoutTrend.color}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Badges ({userProfile.badges?.length || 0}/{Object.keys(BADGES).length})
            </h2>
          </div>

          {/* Earned badges — always visible */}
          {(userProfile.badges?.length || 0) === 0 ? (
            <p className="text-xs text-slate-400 text-center py-3">No badges yet — start your journey!</p>
          ) : (
            <div className="grid grid-cols-4 gap-2 mb-3">
              {Object.entries(BADGES)
                .filter(([key]) => userProfile.badges?.includes(key))
                .map(([key, badge]) => (
                  <motion.div key={key} whileHover={{ scale: 1.05 }} transition={{ type: 'spring', stiffness: 300 }}>
                    <Card className="border-0 shadow-sm bg-gradient-to-br from-amber-50 to-yellow-100 ring-1 ring-amber-200">
                      <CardContent className="p-2 text-center">
                        <div className="text-2xl mb-0.5">{badge.icon}</div>
                        <p className="text-xs font-semibold text-slate-800 leading-tight line-clamp-1">{badge.name}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
            </div>
          )}

          {/* Explore All Badges dropdown */}
          <button
            onClick={() => setBadgesExpanded(e => !e)}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-600 transition-all"
          >
            {badgesExpanded ? 'Hide All Badges' : `Explore All ${Object.keys(BADGES).length} Badges`}
            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${badgesExpanded ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {badgesExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-100">
                  {Object.entries(BADGES).map(([key, badge]) => {
                    const earned = userProfile.badges?.includes(key);
                    return (
                      <Card key={key} className={`border-0 shadow-sm ${earned ? 'bg-gradient-to-br from-amber-50 to-yellow-100 ring-1 ring-amber-200' : 'bg-slate-100 opacity-50'}`}>
                        <CardContent className="p-2 text-center">
                          <div className={`text-2xl mb-0.5 ${earned ? '' : 'grayscale'}`}>{badge.icon}</div>
                          <p className={`text-xs font-semibold leading-tight ${earned ? 'text-slate-800' : 'text-slate-400'}`}>
                            {earned ? badge.name : '???'}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{earned ? badge.description : 'Keep going...'}</p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Peer Volunteer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <Label className="text-sm font-semibold text-slate-800">Become a Peer Volunteer</Label>
                  <p className="text-xs text-slate-500 mt-1">Help support other students</p>
                </div>
                <Switch
                  checked={userProfile.peer_volunteer_interested || false}
                  onCheckedChange={handleVolunteerToggle}
                />
              </div>
              {userProfile.peer_volunteer_interested && (
                <Link to={createPageUrl('VolunteerApplication')}>
                  <Button size="sm" variant="outline" className="w-full mt-3">
                    Start Application
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Logout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
        </motion.div>
      </div>
    </div>
  );
}