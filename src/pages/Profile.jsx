import React, { useState } from 'react';
import { motion } from 'framer-motion';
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
  Sparkles
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

const BADGES = {
  'first_flight': { name: 'First Flight', icon: '🕊️', description: 'First login', points: 0 },
  'feather_finder': { name: 'Feather Finder', icon: '🪶', description: 'Read first study', points: 0 },
  'steady_wings': { name: 'Steady Wings', icon: '🦅', description: '7-day streak', points: 0 },
  'sky_scholar': { name: 'Sky Scholar', icon: '📚', description: '25 studies read', points: 0 },
  'calm_navigator': { name: 'Calm Navigator', icon: '🧘', description: '10 coping tools tried', points: 0 },
  'nest_builder': { name: 'Nest Builder', icon: '🏡', description: '30 journal entries', points: 0 },
  'wind_rider': { name: 'Wind Rider', icon: '🌬️', description: '50 coping tools tried', points: 0 },
  'golden_feather': { name: 'Golden Feather', icon: '✨', description: '1000 points', points: 1000 },
  'early_bird': { name: 'Early Bird', icon: '🌅', description: '5 AM check-in', points: 0 },
  'night_owl': { name: 'Night Owl', icon: '🦉', description: '10 late entries', points: 0 },
  'cloud_breaker': { name: 'Cloud Breaker', icon: '⛅', description: 'Burnout dropped 20%', points: 0 },
  'year_in_flight': { name: 'Year in Flight', icon: '🎂', description: '1 year user', points: 0 }
};

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState('');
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
    queryFn: () => base44.entities.DailyTracker.list('-date', 6)
  });

  const updateProfile = useMutation({
    mutationFn: (data) => base44.entities.UserProfile.update(userProfile.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      setIsEditing(false);
    }
  });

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

  const getProfilePicEmoji = (level) => {
    const emojis = ['🐣', '🐥', '🐦', '🦜', '🦅', '🦚', '🦩', '🦢'];
    return emojis[Math.min(level - 1, emojis.length - 1)];
  };

  if (!user || !userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-sage-50/30 to-purple-50/20 flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-sage-50/30 to-purple-50/20">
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
                <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-4xl">
                  {getProfilePicEmoji(userProfile.profile_pic_level)}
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
                  <p className="text-sage-100 text-sm mt-1">Member since {new Date(user.created_date || Date.now()).getFullYear()}</p>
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
            <Card className="border-0 shadow-md bg-gradient-to-br from-amber-400 to-orange-500">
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
            <Card className="border-0 shadow-md bg-gradient-to-br from-violet-400 to-purple-500">
              <CardContent className="p-4 text-center">
                <Sparkles className="w-8 h-8 text-white mx-auto mb-2" />
                <p className="text-3xl font-bold text-white">{userProfile.points}</p>
                <p className="text-xs text-white/80">Total Points</p>
                <p className="text-xs text-white/60 mt-1">Level {userProfile.profile_pic_level}</p>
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
          <h2 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Badges Earned ({userProfile.badges?.length || 0})
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(BADGES).map(([key, badge]) => {
              const earned = userProfile.badges?.includes(key);
              return (
                <Card
                  key={key}
                  className={`border-0 shadow-sm ${earned ? 'bg-white' : 'bg-slate-100 opacity-50'}`}
                >
                  <CardContent className="p-3 text-center">
                    <div className="text-3xl mb-1">{badge.icon}</div>
                    <p className={`text-xs font-semibold ${earned ? 'text-slate-800' : 'text-slate-400'}`}>
                      {badge.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{badge.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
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