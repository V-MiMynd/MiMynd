import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Leaf, Palette, Award, CheckCircle, Lock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export const THEMES = [
  {
    key: 'default',
    name: 'Calm Sky',
    emoji: '🌤️',
    cost: 0,
    preview: 'from-sky-50 via-blue-50 to-indigo-50',
    description: 'The classic serene blue palette',
    vars: {}
  },
  {
    key: 'forest',
    name: 'Forest Mist',
    emoji: '🌲',
    cost: 50,
    preview: 'from-emerald-50 via-green-50 to-teal-50',
    description: 'Grounding greens of a quiet forest',
    vars: { '--tw-gradient-from': '#ecfdf5', '--primary': '160 60% 45%' }
  },
  {
    key: 'ocean',
    name: 'Deep Ocean',
    emoji: '🌊',
    cost: 50,
    preview: 'from-blue-100 via-cyan-50 to-sky-100',
    description: 'Deep calming ocean blues',
    vars: { '--primary': '210 80% 45%' }
  },
  {
    key: 'lavender',
    name: 'Lavender Dream',
    emoji: '💜',
    cost: 75,
    preview: 'from-purple-50 via-violet-50 to-fuchsia-50',
    description: 'Soft dreamy lavender hues',
    vars: { '--primary': '270 60% 55%' }
  },
  {
    key: 'sunrise',
    name: 'Sunrise Gold',
    emoji: '🌅',
    cost: 100,
    preview: 'from-amber-50 via-orange-50 to-yellow-50',
    description: 'Warm energizing sunrise tones',
    vars: { '--primary': '35 80% 50%' }
  },
  {
    key: 'midnight',
    name: 'Midnight Focus',
    emoji: '🌙',
    cost: 150,
    preview: 'from-slate-800 via-slate-700 to-indigo-900',
    description: 'Dark mode for focused nights',
    vars: { '--background': '222 30% 10%', '--foreground': '0 0% 95%', '--card': '222 30% 15%', '--primary': '230 60% 60%' }
  },
];

export const SHOP_BADGES = [
  { key: 'leaf_collector', name: 'Leaf Collector', emoji: '🍃', cost: 30, description: 'The beginning of your leaf journey' },
  { key: 'zen_master', name: 'Zen Master', emoji: '🧘', cost: 60, description: 'Inner peace achieved' },
  { key: 'streak_legend', name: 'Streak Legend', emoji: '⚡', cost: 80, description: 'Consistency is your superpower' },
  { key: 'night_owl', name: 'Night Owl', emoji: '🦉', cost: 50, description: 'Still here, still growing' },
  { key: 'bloom', name: 'In Full Bloom', emoji: '🌸', cost: 120, description: 'Your growth is beautiful' },
  { key: 'diamond_mind', name: 'Diamond Mind', emoji: '💎', cost: 200, description: 'Rare, resilient, radiant' },
];

function LeafBalance({ leaves }) {
  return (
    <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-4 py-2">
      <span className="text-xl">🍃</span>
      <span className="font-bold text-green-700 text-lg">{leaves ?? 0}</span>
      <span className="text-green-600 text-sm">leaves</span>
    </div>
  );
}

export default function LeafShop() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('themes');
  const [toast, setToast] = useState(null);

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });

  const { data: profile, isLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
    enabled: !!user
  });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const purchaseMutation = useMutation({
    mutationFn: async ({ type, key, cost }) => {
      if (!profile) return;
      if ((profile.leaves || 0) < cost) throw new Error('Not enough leaves!');

      const updates = { leaves: (profile.leaves || 0) - cost };

      if (type === 'theme') {
        const unlocked = profile.unlocked_themes || ['default'];
        if (!unlocked.includes(key)) {
          updates.unlocked_themes = [...unlocked, key];
        }
        updates.active_theme = key;
      } else {
        const unlocked = profile.unlocked_badges || [];
        if (!unlocked.includes(key)) {
          updates.unlocked_badges = [...unlocked, key];
        }
      }

      await base44.entities.UserProfile.update(profile.id, updates);
    },
    onSuccess: (_, { type, key }) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      showToast(type === 'theme' ? '🎨 Theme unlocked & applied!' : '🏆 Badge unlocked!');
    },
    onError: (err) => showToast(err.message, 'error')
  });

  const activateTheme = useMutation({
    mutationFn: async (key) => {
      await base44.entities.UserProfile.update(profile.id, { active_theme: key });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      showToast('🎨 Theme applied!');
    }
  });

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin" />
    </div>
  );

  const leaves = profile?.leaves || 0;
  const unlockedThemes = profile?.unlocked_themes || ['default'];
  const unlockedBadges = profile?.unlocked_badges || [];
  const activeTheme = profile?.active_theme || 'default';

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 pb-24">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-lg font-semibold text-sm ${
              toast.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-800'
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              🍃 Leaf Shop
            </h1>
            <p className="text-sm text-slate-500 mt-1">Spend your leaves on themes & badges</p>
          </div>
          <LeafBalance leaves={leaves} />
        </div>

        {/* Earn info banner */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-green-100 to-emerald-100 mb-6">
          <CardContent className="p-4">
            <p className="text-sm text-green-800 font-medium">💡 How to earn leaves</p>
            <p className="text-xs text-green-700 mt-1">Complete your daily check-in: <strong>🍃 5 leaves</strong> · Streak bonuses: <strong>+2 per streak day</strong></p>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('themes')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all ${
              tab === 'themes' ? 'bg-white shadow-md text-green-700' : 'text-slate-500 hover:bg-white/60'
            }`}
          >
            <Palette className="w-4 h-4" /> Themes
          </button>
          <button
            onClick={() => setTab('badges')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all ${
              tab === 'badges' ? 'bg-white shadow-md text-green-700' : 'text-slate-500 hover:bg-white/60'
            }`}
          >
            <Award className="w-4 h-4" /> Badges
          </button>
        </div>

        {/* Themes */}
        {tab === 'themes' && (
          <div className="grid grid-cols-1 gap-4">
            {THEMES.map((theme) => {
              const owned = unlockedThemes.includes(theme.key);
              const active = activeTheme === theme.key;
              const canAfford = leaves >= theme.cost;

              return (
                <motion.div key={theme.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className={`border-2 transition-all ${active ? 'border-green-400 shadow-lg' : 'border-transparent shadow-md'}`}>
                    <CardContent className="p-4 flex items-center gap-4">
                      {/* Preview swatch */}
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${theme.preview} flex-shrink-0 flex items-center justify-center text-2xl shadow-inner`}>
                        {theme.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800">{theme.name}</span>
                          {active && <Badge className="bg-green-100 text-green-700 text-xs">Active</Badge>}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{theme.description}</p>
                        <p className="text-xs text-green-600 font-medium mt-1">
                          {theme.cost === 0 ? 'Free' : `🍃 ${theme.cost} leaves`}
                        </p>
                      </div>
                      <div>
                        {owned ? (
                          active ? (
                            <CheckCircle className="w-6 h-6 text-green-500" />
                          ) : (
                            <Button size="sm" variant="outline" className="text-green-700 border-green-300"
                              onClick={() => activateTheme.mutate(theme.key)}
                              disabled={activateTheme.isPending}
                            >
                              Apply
                            </Button>
                          )
                        ) : (
                          <Button
                            size="sm"
                            disabled={!canAfford || purchaseMutation.isPending}
                            className="bg-green-500 hover:bg-green-600 text-white"
                            onClick={() => purchaseMutation.mutate({ type: 'theme', key: theme.key, cost: theme.cost })}
                          >
                            {!canAfford ? <Lock className="w-3 h-3" /> : 'Buy'}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Badges */}
        {tab === 'badges' && (
          <div className="grid grid-cols-2 gap-4">
            {SHOP_BADGES.map((badge) => {
              const owned = unlockedBadges.includes(badge.key);
              const canAfford = leaves >= badge.cost;

              return (
                <motion.div key={badge.key} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <Card className={`border-2 transition-all ${owned ? 'border-green-300 bg-green-50' : 'border-transparent'} shadow-md`}>
                    <CardContent className="p-4 text-center">
                      <div className="text-4xl mb-2">{badge.emoji}</div>
                      <p className="font-semibold text-slate-800 text-sm">{badge.name}</p>
                      <p className="text-xs text-slate-500 mt-1 mb-3">{badge.description}</p>
                      {owned ? (
                        <Badge className="bg-green-100 text-green-700">Owned ✓</Badge>
                      ) : (
                        <Button
                          size="sm"
                          disabled={!canAfford || purchaseMutation.isPending}
                          className="bg-green-500 hover:bg-green-600 text-white w-full"
                          onClick={() => purchaseMutation.mutate({ type: 'badge', key: badge.key, cost: badge.cost })}
                        >
                          {!canAfford ? <><Lock className="w-3 h-3 mr-1" /> {badge.cost}🍃</> : `Buy · ${badge.cost}🍃`}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}