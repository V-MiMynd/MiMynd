import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Leaf, Palette, Award, CheckCircle, Lock, Smile } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { applyTheme } from '@/components/ThemeProvider';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export const THEMES = [
  { key: 'default', name: 'Calm Sky', emoji: '🌤️', cost: 0, preview: 'from-sky-50 via-blue-50 to-indigo-50', description: 'The classic serene blue palette' },
  { key: 'forest', name: 'Forest Mist', emoji: '🌲', cost: 200, preview: 'from-emerald-50 via-green-50 to-teal-50', description: 'Grounding greens of a quiet forest' },
  { key: 'ocean', name: 'Deep Ocean', emoji: '🌊', cost: 200, preview: 'from-blue-100 via-cyan-50 to-sky-100', description: 'Deep calming ocean blues' },
  { key: 'lavender', name: 'Lavender Dream', emoji: '💜', cost: 350, preview: 'from-purple-50 via-violet-50 to-fuchsia-50', description: 'Soft dreamy lavender hues' },
  { key: 'sunrise', name: 'Sunrise Gold', emoji: '🌅', cost: 500, preview: 'from-amber-50 via-orange-50 to-yellow-50', description: 'Warm energizing sunrise tones' },
  { key: 'midnight', name: 'Midnight Focus', emoji: '🌙', cost: 750, preview: 'from-slate-800 via-slate-700 to-indigo-900', description: 'Dark mode for focused nights' },
  { key: 'cherry', name: 'Cherry Blossom', emoji: '🌸', cost: 400, preview: 'from-pink-50 via-rose-50 to-fuchsia-50', description: 'Soft pink petals of spring' },
  { key: 'mint', name: 'Fresh Mint', emoji: '🍃', cost: 300, preview: 'from-teal-50 via-green-50 to-emerald-50', description: 'Crisp and refreshing mint tones' },
  { key: 'desert', name: 'Desert Sand', emoji: '🏜️', cost: 280, preview: 'from-amber-100 via-yellow-50 to-orange-50', description: 'Warm and earthy desert vibes' },
  { key: 'arctic', name: 'Arctic Frost', emoji: '❄️', cost: 320, preview: 'from-slate-50 via-blue-50 to-cyan-100', description: 'Cool, crisp and crystal clear' },
  { key: 'sakura', name: 'Sakura Night', emoji: '🌸', cost: 600, preview: 'from-pink-900 via-rose-800 to-fuchsia-900', description: 'Blossoms under a dark sky' },
  { key: 'jungle', name: 'Jungle Deep', emoji: '🌴', cost: 450, preview: 'from-green-900 via-emerald-800 to-teal-900', description: 'Dense, lush jungle canopy' },
  { key: 'aurora', name: 'Aurora Borealis', emoji: '🌌', cost: 900, preview: 'from-teal-400 via-purple-500 to-indigo-600', description: 'Dancing lights across the sky' },
  { key: 'rose_gold', name: 'Rose Gold', emoji: '✨', cost: 550, preview: 'from-rose-100 via-pink-100 to-amber-50', description: 'Warm metallic elegance' },
  { key: 'storm', name: 'Stormy Seas', emoji: '⛈️', cost: 400, preview: 'from-slate-400 via-blue-400 to-indigo-500', description: 'Raw power of a storm at sea' },
  { key: 'autumn', name: 'Autumn Leaves', emoji: '🍂', cost: 350, preview: 'from-orange-100 via-amber-100 to-red-50', description: 'Warm golds and russet reds' },
  { key: 'neon', name: 'Neon City', emoji: '🌃', cost: 700, preview: 'from-violet-900 via-fuchsia-900 to-pink-900', description: 'Bright neon lights of the city' },
  { key: 'glacier', name: 'Glacier Blue', emoji: '🧊', cost: 480, preview: 'from-blue-200 via-cyan-100 to-teal-200', description: 'Ancient, pure glacial blue' },
];

export const SHOP_BADGES = [
  { key: 'leaf_collector', name: 'Leaf Collector', emoji: '🍃', cost: 150, description: 'The beginning of your leaf journey' },
  { key: 'zen_master', name: 'Zen Master', emoji: '🧘', cost: 300, description: 'Inner peace achieved' },
  { key: 'streak_legend', name: 'Streak Legend', emoji: '⚡', cost: 400, description: 'Consistency is your superpower' },
  { key: 'night_owl', name: 'Night Owl', emoji: '🦉', cost: 250, description: 'Still here, still growing' },
  { key: 'bloom', name: 'In Full Bloom', emoji: '🌸', cost: 600, description: 'Your growth is beautiful' },
  { key: 'diamond_mind', name: 'Diamond Mind', emoji: '💎', cost: 1000, description: 'Rare, resilient, radiant' },
  { key: 'galaxy_brain', name: 'Galaxy Brain', emoji: '🌌', cost: 800, description: 'Thinking on another level' },
  { key: 'lotus', name: 'Lotus Rising', emoji: '🪷', cost: 500, description: 'Beautiful things grow through difficulty' },
  { key: 'thunder', name: 'Thunderstruck', emoji: '⛈️', cost: 350, description: 'You faced the storm and came through' },
  { key: 'comet', name: 'Comet', emoji: '☄️', cost: 700, description: 'A streak of unstoppable brilliance' },
  { key: 'forest_guardian', name: 'Forest Guardian', emoji: '🌲', cost: 280, description: 'Protector of calm and nature' },
  { key: 'deep_sea', name: 'Deep Sea Explorer', emoji: '🐋', cost: 450, description: 'Brave enough to go deep' },
  { key: 'sunriser', name: 'Early Riser', emoji: '🌅', cost: 200, description: 'Every morning is a fresh start' },
  { key: 'mountain_top', name: 'Mountain Top', emoji: '🏔️', cost: 600, description: 'You climbed every obstacle' },
  { key: 'phoenix', name: 'Phoenix', emoji: '🔥', cost: 900, description: 'Rising from the ashes stronger' },
  { key: 'bumblebee', name: 'Busy Bee', emoji: '🐝', cost: 180, description: 'Small actions, big results' },
  { key: 'moonchaser', name: 'Moon Chaser', emoji: '🌙', cost: 380, description: 'Dreams are worth chasing' },
  { key: 'rainbow_heart', name: 'Rainbow Heart', emoji: '🌈', cost: 550, description: 'Love and colour in everything' },
  { key: 'anchor', name: 'Anchored', emoji: '⚓', cost: 320, description: 'Steady no matter the waves' },
  { key: 'seed_to_tree', name: 'Seed to Tree', emoji: '🌳', cost: 750, description: 'Look how far you have grown' },
  { key: 'break_champion', name: 'Break Champion', emoji: '🏖️', cost: 0, challengeOnly: true, description: '🏆 Earned by completing the Summer Break Challenge' },
  { key: 'winter_warrior', name: 'Winter Warrior', emoji: '❄️', cost: 0, challengeOnly: true, description: '🏆 Earned by completing the Winter Break Challenge' },
  { key: 'fall_explorer', name: 'Fall Explorer', emoji: '🍂', cost: 0, challengeOnly: true, description: '🏆 Earned by completing the Fall Break Challenge' },
  { key: 'spring_bloomer', name: 'Spring Bloomer', emoji: '🌸', cost: 0, challengeOnly: true, description: '🏆 Earned by completing the Spring Break Challenge' },
];

export const AVATARS = [
  { key: '🌱', name: 'Seedling', cost: 0, description: 'Where it all begins' },
  { key: '🌿', name: 'Sprout', cost: 0, description: 'Growing every day' },
  // Birds
  { key: '🐦', name: 'Bluebird', cost: 80, description: 'Simple and free' },
  { key: '🦅', name: 'Eagle', cost: 250, description: 'Soaring above it all' },
  { key: '🦆', name: 'Duck', cost: 100, description: 'Calm on the surface' },
  { key: '🦉', name: 'Owl', cost: 180, description: 'Wise and watchful' },
  { key: '🦜', name: 'Parrot', cost: 220, description: 'Colourful and vocal' },
  { key: '🐧', name: 'Penguin', cost: 150, description: 'Cool under pressure' },
  { key: '🦢', name: 'Swan', cost: 300, description: 'Graceful and elegant' },
  { key: '🦩', name: 'Flamingo', cost: 280, description: 'Stand out from the crowd' },
  { key: '🐓', name: 'Rooster', cost: 120, description: 'Up early, ready to go' },
  { key: '🦚', name: 'Peacock', cost: 400, description: 'Show your colours' },
  { key: '🦤', name: 'Dodo', cost: 350, description: 'One of a kind' },
  { key: '🕊️', name: 'Dove', cost: 200, description: 'Peace and calm' },
  { key: '🦋', name: 'Butterfly', cost: 100, description: 'Transformation in progress' },
  // Animals
  { key: '🐺', name: 'Wolf', cost: 300, description: 'Resilient and strong' },
  { key: '🦊', name: 'Fox', cost: 200, description: 'Clever and curious' },
  { key: '🐬', name: 'Dolphin', cost: 200, description: 'Smart and joyful' },
  { key: '🐨', name: 'Koala', cost: 180, description: 'Chill and unbothered' },
  { key: '🦁', name: 'Lion', cost: 450, description: 'Brave and bold' },
  { key: '🐘', name: 'Elephant', cost: 380, description: 'Never forget your progress' },
  { key: '🦋', name: 'Butterfly', cost: 150, description: 'Always evolving' },
  { key: '🐢', name: 'Turtle', cost: 130, description: 'Slow and steady wins' },
  { key: '🦔', name: 'Hedgehog', cost: 160, description: 'Small but mighty' },
  { key: '🐸', name: 'Frog', cost: 100, description: 'Leap forward today' },
  { key: '🦌', name: 'Deer', cost: 260, description: 'Gentle and graceful' },
  { key: '🐿️', name: 'Squirrel', cost: 110, description: 'Always prepared' },
  // Nature
  { key: '🌻', name: 'Sunflower', cost: 140, description: 'Always facing the light' },
  { key: '🌊', name: 'Wave', cost: 300, description: 'Go with the flow' },
  { key: '🌙', name: 'Moon Child', cost: 350, description: 'Glowing in the dark' },
  { key: '⭐', name: 'Star', cost: 150, description: 'Shine bright' },
  { key: '🔥', name: 'On Fire', cost: 600, description: 'Unstoppable energy' },
  { key: '🌸', name: 'Blossom', cost: 170, description: 'Beautiful things bloom slowly' },
  { key: '🍄', name: 'Mushroom', cost: 190, description: 'Thriving in the shade' },
  { key: '🌈', name: 'Rainbow', cost: 500, description: 'After every storm' },
  { key: '❄️', name: 'Snowflake', cost: 230, description: 'Uniquely you' },
  { key: '🌋', name: 'Volcano', cost: 550, description: 'Powerful energy within' },
  { key: '🐉', name: 'Dragon', cost: 700, description: 'Fierce and unstoppable' },
  { key: '🦄', name: 'Unicorn', cost: 800, description: 'One of a kind' },
  { key: '🏖️', name: 'Break Champion', cost: 0, challengeOnly: true, description: '🏆 Earned by completing the Summer Break Challenge' },
  { key: '⛄', name: 'Winter Warrior', cost: 0, challengeOnly: true, description: '🏆 Earned by completing the Winter Break Challenge' },
  { key: '🍂', name: 'Fall Explorer', cost: 0, challengeOnly: true, description: '🏆 Earned by completing the Fall Break Challenge' },
  { key: '🌸', name: 'Spring Bloomer', cost: 0, challengeOnly: true, description: '🏆 Earned by completing the Spring Break Challenge' },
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
  const [tab, setTab] = useState('avatars');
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
      if ((profile.leaves || 0) < cost) throw new Error('Not enough leaves! 🍃');
      const updates = { leaves: (profile.leaves || 0) - cost };
      if (type === 'theme') {
        applyTheme(key);
        const unlocked = profile.unlocked_themes || ['default'];
        if (!unlocked.includes(key)) updates.unlocked_themes = [...unlocked, key];
        updates.active_theme = key;
      } else if (type === 'badge') {
        const unlocked = profile.unlocked_badges || [];
        if (!unlocked.includes(key)) updates.unlocked_badges = [...unlocked, key];
      } else if (type === 'avatar') {
        const unlocked = profile.unlocked_avatars || ['🌱'];
        if (!unlocked.includes(key)) updates.unlocked_avatars = [...unlocked, key];
        updates.active_avatar = key;
      }
      await base44.entities.UserProfile.update(profile.id, updates);
    },
    onSuccess: (_, { type, key }) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      const msgs = { theme: '🎨 Theme unlocked & applied!', badge: '🏆 Badge unlocked!', avatar: '😎 Avatar updated!' };
      showToast(msgs[type] || 'Unlocked!');
    },
    onError: (err) => showToast(err.message, 'error')
  });

  const activateTheme = useMutation({
    mutationFn: (key) => { applyTheme(key); return base44.entities.UserProfile.update(profile.id, { active_theme: key }); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['userProfile'] }); showToast('🎨 Theme applied!'); }
  });

  const activateAvatar = useMutation({
    mutationFn: (key) => base44.entities.UserProfile.update(profile.id, { active_avatar: key }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['userProfile'] }); showToast('😎 Avatar set!'); }
  });

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin" />
    </div>
  );

  const leaves = profile?.leaves || 0;
  const unlockedThemes = profile?.unlocked_themes || ['default'];
  const unlockedBadges = profile?.unlocked_badges || [];
  const unlockedAvatars = profile?.unlocked_avatars || ['🌱'];
  const activeTheme = profile?.active_theme || 'default';
  const activeAvatar = profile?.active_avatar || '🌱';

  const tabs = [
    { key: 'avatars', label: 'Avatars', icon: Smile },
    { key: 'themes', label: 'Themes', icon: Palette },
    { key: 'badges', label: 'Badges', icon: Award },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 pb-24">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-lg font-semibold text-sm ${toast.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-800'}`}>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">🍃 Leaf Shop</h1>
            <p className="text-sm text-slate-500 mt-1">Spend your leaves on cool stuff</p>
          </div>
          <LeafBalance leaves={leaves} />
        </div>

        {/* Earn info */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-green-100 to-emerald-100 mb-6">
          <CardContent className="p-4">
            <p className="text-sm text-green-800 font-medium">💡 How to earn leaves</p>
            <p className="text-xs text-green-700 mt-1">Daily check-in: <strong>🍃 20 leaves</strong> · Streak bonus: <strong>+5 per streak day</strong> · Quest bonus: <strong>+30 when all done</strong></p>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all ${tab === t.key ? 'bg-white shadow-md text-green-700' : 'text-slate-500 hover:bg-white/60'}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Avatars */}
        {tab === 'avatars' && (
          <div className="grid grid-cols-3 gap-3">
            {AVATARS.map((av) => {
              const owned = unlockedAvatars.includes(av.key);
              const active = activeAvatar === av.key;
              const canAfford = leaves >= av.cost;
              return (
                <motion.div key={av.key + av.name} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                  <Card className={`border-2 transition-all text-center ${active ? 'border-green-400 shadow-lg' : 'border-transparent shadow-sm'} ${!owned && av.challengeOnly ? 'opacity-60' : ''}`}>
                    <CardContent className="p-4">
                      <div className="text-5xl mb-2">{av.key}</div>
                      <p className="font-semibold text-slate-800 text-sm">{av.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5 mb-3">{av.description}</p>
                      {owned ? (
                        active ? <Badge className="bg-green-100 text-green-700 w-full justify-center">Active ✓</Badge>
                        : <Button size="sm" variant="outline" className="w-full text-green-700 border-green-300 text-xs"
                            onClick={() => activateAvatar.mutate(av.key)}>Set Active</Button>
                      ) : av.challengeOnly ? (
                        <div className="flex items-center justify-center gap-1 text-xs text-slate-400 font-medium">
                          <Lock className="w-3 h-3" /> Challenge only
                        </div>
                      ) : (
                        <Button size="sm" disabled={!canAfford || purchaseMutation.isPending}
                          className="w-full bg-green-500 hover:bg-green-600 text-white text-xs"
                          onClick={() => purchaseMutation.mutate({ type: 'avatar', key: av.key, cost: av.cost })}>
                          {!canAfford ? <><Lock className="w-3 h-3 mr-1" />{av.cost}🍃</> : `${av.cost} 🍃`}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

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
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${theme.preview} flex-shrink-0 flex items-center justify-center text-2xl shadow-inner`}>
                        {theme.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800">{theme.name}</span>
                          {active && <Badge className="bg-green-100 text-green-700 text-xs">Active</Badge>}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{theme.description}</p>
                        <p className="text-xs text-green-600 font-medium mt-1">{theme.cost === 0 ? 'Free' : `🍃 ${theme.cost} leaves`}</p>
                      </div>
                      <div>
                        {owned ? (
                          active ? <CheckCircle className="w-6 h-6 text-green-500" />
                          : <Button size="sm" variant="outline" className="text-green-700 border-green-300"
                              onClick={() => activateTheme.mutate(theme.key)} disabled={activateTheme.isPending}>Apply</Button>
                        ) : (
                          <Button size="sm" disabled={!canAfford || purchaseMutation.isPending}
                            className="bg-green-500 hover:bg-green-600 text-white"
                            onClick={() => purchaseMutation.mutate({ type: 'theme', key: theme.key, cost: theme.cost })}>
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
                  <Card className={`border-2 transition-all ${owned ? 'border-green-300 bg-green-50' : 'border-transparent'} shadow-md ${!owned && badge.challengeOnly ? 'opacity-60' : ''}`}>
                    <CardContent className="p-4 text-center">
                      <div className="text-4xl mb-2">{badge.emoji}</div>
                      <p className="font-semibold text-slate-800 text-sm">{badge.name}</p>
                      <p className="text-xs text-slate-500 mt-1 mb-3">{badge.description}</p>
                      {owned ? (
                        <Badge className="bg-green-100 text-green-700">Owned ✓</Badge>
                      ) : badge.challengeOnly ? (
                        <div className="flex items-center justify-center gap-1 text-xs text-slate-400 font-medium">
                          <Lock className="w-3 h-3" /> Challenge only
                        </div>
                      ) : (
                        <Button size="sm" disabled={!canAfford || purchaseMutation.isPending}
                          className="bg-green-500 hover:bg-green-600 text-white w-full text-xs"
                          onClick={() => purchaseMutation.mutate({ type: 'badge', key: badge.key, cost: badge.cost })}>
                          {!canAfford ? <><Lock className="w-3 h-3 mr-1" />{badge.cost}🍃</> : `Buy · ${badge.cost}🍃`}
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