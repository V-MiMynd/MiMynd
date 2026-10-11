import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Leaf, Palette, Award, CheckCircle, Lock, Smile, Cloud, TreePine, Waves, Flower, Flower2, Sun, Moon, Snowflake, Trees, Sparkles, Gem, CloudRain, Droplet, Palmtree, Zap, Fish, Mountain, Flame, Bug, Heart, Anchor } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { applyTheme } from '@/components/ThemeProvider';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getBiome, getBiomeBalance, getBiomeAvatars, addBiomeCurrency, spendBiomeCurrency,
  CurrencyIcon, getAvatarEmoji,
} from '@/lib/biomeCurrency';
import { triggerBadge } from '@/components/BadgeUnlockToast';
import WinEmoji from '@/components/WinEmoji';
import DailyRewardCard from '@/components/DailyRewardCard';
import confetti from 'canvas-confetti';
import usePullToRefresh from '@/hooks/usePullToRefresh';
import PullToRefreshIndicator from '@/components/PullToRefreshIndicator';

const THEME_ICONS = {
  default: Cloud, forest: TreePine, ocean: Waves, lavender: Flower, sunrise: Sun,
  midnight: Moon, cherry: Flower2, mint: Leaf, desert: Sun, arctic: Snowflake,
  sakura: Flower2, jungle: Trees, aurora: Sparkles, rose_gold: Gem, storm: CloudRain,
  autumn: Leaf, neon: Sparkles, glacier: Droplet, harvest: Leaf, lagoon: Waves, snowfall: Snowflake, lilyfield: Flower,
  halloween: Flame, christmas: Snowflake, stpatricks: Leaf, july4: Sparkles,
};
const BADGE_ICONS = {
  leaf_collector: Leaf, zen_master: Sparkles, streak_legend: Zap, night_owl: Moon,
  bloom: Flower, diamond_mind: Gem, galaxy_brain: Sparkles, lotus: Flower2,
  thunder: CloudRain, comet: Sparkles, forest_guardian: TreePine, deep_sea: Fish,
  sunriser: Sun, mountain_top: Mountain, phoenix: Flame, bumblebee: Bug,
  moonchaser: Moon, rainbow_heart: Heart, anchor: Anchor, seed_to_tree: Trees,
  break_champion: Palmtree, winter_warrior: Snowflake, fall_explorer: Leaf,
  spring_bloomer: Flower,
};

const AVATAR_COLORS = ['text-sky-500','text-indigo-500','text-amber-500','text-rose-500','text-emerald-500','text-purple-500','text-cyan-500','text-orange-500'];

export const THEMES = [
  { key: 'default', name: 'Calm Sky', emoji: '🌤️', cost: 0, preview: 'from-sky-50 via-blue-50 to-indigo-50', description: 'The classic serene blue palette' },
  { key: 'forest', name: 'Forest Mist', emoji: '🌲', cost: 400, preview: 'from-emerald-50 via-green-50 to-teal-50', description: 'Grounding greens of a quiet forest' },
  { key: 'ocean', name: 'Deep Ocean', emoji: '🌊', cost: 450, preview: 'from-blue-100 via-cyan-50 to-sky-100', description: 'Deep calming ocean blues' },
  { key: 'lavender', name: 'Lavender Dream', emoji: '💜', cost: 600, preview: 'from-purple-50 via-violet-50 to-fuchsia-50', description: 'Soft dreamy lavender hues' },
  { key: 'sunrise', name: 'Sunrise Gold', emoji: '🌅', cost: 750, preview: 'from-amber-50 via-orange-50 to-yellow-50', description: 'Warm energizing sunrise tones' },
  { key: 'midnight', name: 'Midnight Focus', emoji: '🌙', cost: 1000, preview: 'from-slate-800 via-slate-700 to-indigo-900', description: 'Dark mode for focused nights' },
  { key: 'cherry', name: 'Cherry Blossom', emoji: '🌸', cost: 650, preview: 'from-pink-50 via-rose-50 to-fuchsia-50', description: 'Soft pink petals of spring' },
  { key: 'mint', name: 'Fresh Mint', emoji: '🍃', cost: 550, preview: 'from-teal-50 via-green-50 to-emerald-50', description: 'Crisp and refreshing mint tones' },
  { key: 'desert', name: 'Desert Sand', emoji: '🏜️', cost: 500, preview: 'from-amber-100 via-yellow-50 to-orange-50', description: 'Warm and earthy desert vibes' },
  { key: 'arctic', name: 'Arctic Frost', emoji: '❄️', cost: 580, preview: 'from-slate-50 via-blue-50 to-cyan-100', description: 'Cool, crisp and crystal clear' },
  { key: 'sakura', name: 'Sakura Night', emoji: '🌸', cost: 850, preview: 'from-pink-900 via-rose-800 to-fuchsia-900', description: 'Blossoms under a dark sky' },
  { key: 'jungle', name: 'Jungle Deep', emoji: '🌴', cost: 800, preview: 'from-green-900 via-emerald-800 to-teal-900', description: 'Dense, lush jungle canopy' },
  { key: 'aurora', name: 'Aurora Borealis', emoji: '🌌', cost: 1500, preview: 'from-teal-400 via-purple-500 to-indigo-600', description: 'Dancing lights across the sky' },
  { key: 'rose_gold', name: 'Rose Gold', emoji: '✨', cost: 900, preview: 'from-rose-100 via-pink-100 to-amber-50', description: 'Warm metallic elegance' },
  { key: 'storm', name: 'Stormy Seas', emoji: '⛈️', cost: 700, preview: 'from-slate-400 via-blue-400 to-indigo-500', description: 'Raw power of a storm at sea' },
  { key: 'autumn', name: 'Autumn Leaves', emoji: '🍂', cost: 650, preview: 'from-orange-100 via-amber-100 to-red-50', description: 'Warm golds and russet reds' },
  { key: 'neon', name: 'Neon City', emoji: '🌃', cost: 1100, preview: 'from-violet-900 via-fuchsia-900 to-pink-900', description: 'Bright neon lights of the city' },
  { key: 'glacier', name: 'Glacier Blue', emoji: '🧊', cost: 850, preview: 'from-blue-200 via-cyan-100 to-teal-200', description: 'Ancient, pure glacial blue' },
  { key: 'harvest', name: 'Harvest', emoji: '🎃', cost: 0, challengeOnly: true, preview: 'from-amber-100 via-orange-200 to-yellow-100', description: 'Pumpkin-patch warmth — unlock with the Fall break challenge' },
  { key: 'lagoon', name: 'Lagoon', emoji: '🏖️', cost: 0, challengeOnly: true, preview: 'from-teal-100 via-cyan-100 to-sky-100', description: 'Sun, sand and pool days — unlock with the Summer break challenge' },
  { key: 'snowfall', name: 'Snowfall', emoji: '❄️', cost: 0, challengeOnly: true, preview: 'from-sky-100 via-blue-100 to-slate-100', description: 'Frost and holiday spirit — unlock with the Winter break challenge' },
  { key: 'lilyfield', name: 'Lily Field', emoji: '🪷', cost: 0, challengeOnly: true, preview: 'from-green-100 via-lime-100 to-emerald-100', description: 'A field of lilies — unlock with the Spring break challenge' },
  { key: 'halloween', name: 'Halloween', emoji: '🎃', cost: 700, preview: 'from-orange-900 via-amber-900 to-purple-900', description: 'Spooky pumpkin-night vibes' },
  { key: 'christmas', name: 'Christmas', emoji: '🎄', cost: 800, preview: 'from-red-700 via-green-700 to-amber-300', description: 'Festive red, green and gold' },
  { key: 'stpatricks', name: "St Patrick's", emoji: '🍀', cost: 750, preview: 'from-green-600 via-emerald-500 to-amber-300', description: 'Shamrock green and gold' },
  { key: 'july4', name: 'Fourth of July', emoji: '🎆', cost: 800, preview: 'from-red-600 via-white to-blue-700', description: 'Red, white and blue celebration' },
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
  { key: 'break_champion', name: 'Break Champion', emoji: '🏖️', cost: 0, challengeOnly: true, description: 'Earn by completing the Summer Break Challenge' },
  { key: 'winter_warrior', name: 'Winter Warrior', emoji: '❄️', cost: 0, challengeOnly: true, description: 'Earned by completing the Winter Break Challenge' },
  { key: 'fall_explorer', name: 'Fall Explorer', emoji: '🍂', cost: 0, challengeOnly: true, description: 'Earned by completing the Fall Break Challenge' },
  { key: 'spring_bloomer', name: 'Spring Bloomer', emoji: '🌸', cost: 0, challengeOnly: true, description: 'Earned by completing the Spring Break Challenge' },
];

// Legacy export kept for any importers; now sourced from the biome config.
export const AVATARS = Object.values(getBiomeAvatars('default')).map(a => ({ key: a.key, name: a.name, cost: a.cost, description: a.description }));

export default function LeafShop() {
  const queryClient = useQueryClient();

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
  }, [queryClient]);
  const { isPulling, pullDistance, threshold } = usePullToRefresh(handleRefresh);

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
      if (!profile) return {};
      const activeTheme = profile.active_theme || 'default';
      const spend = spendBiomeCurrency(profile, cost, activeTheme);
      if (!spend) throw new Error(`Not enough ${getBiome(activeTheme).currency.toLowerCase()}s!`);
      const updates = { balances: spend.balances };
      let biomeBadge = null;
      if (type === 'theme') {
        applyTheme(key);
        const unlocked = profile.unlocked_themes || ['default'];
        const isNew = !unlocked.includes(key);
        if (isNew) updates.unlocked_themes = [...unlocked, key];
        updates.active_theme = key;
        if (isNew && key !== 'default') {
          const themeMeta = THEMES.find(t => t.key === key);
          const badgeId = `biome_${key}`;
          const ub = profile.unlocked_badges || [];
          if (!ub.includes(badgeId)) updates.unlocked_badges = [...ub, badgeId];
          biomeBadge = { name: `${themeMeta?.name || 'Biome'} Biome`, icon: themeMeta?.emoji || '🌍', description: `You unlocked the ${themeMeta?.name || 'new'} biome` };
        }
      } else if (type === 'badge') {
        const unlocked = profile.unlocked_badges || [];
        if (!unlocked.includes(key)) updates.unlocked_badges = [...unlocked, key];
      } else if (type === 'avatar') {
        const unlocked = profile.unlocked_avatars || ['🌱'];
        if (!unlocked.includes(key)) updates.unlocked_avatars = [...unlocked, key];
        updates.active_avatar = key;
      }
      await base44.entities.UserProfile.update(profile.id, updates);
      return { biomeBadge };
    },
    onSuccess: (data, { type }) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      const msgs = { theme: 'Biome unlocked & applied!', badge: 'Badge unlocked!', avatar: 'Avatar equipped!' };
      showToast(msgs[type] || 'Unlocked!');
      if (type === 'theme' || type === 'badge') {
        confetti({ particleCount: type === 'theme' ? 180 : 120, spread: 75, startVelocity: 45, origin: { y: 0.5 }, colors: ['#fbbf24', '#34d399', '#a78bfa', '#f472b6', '#60a5fa'] });
        if (type === 'theme') setTimeout(() => confetti({ particleCount: 130, spread: 100, origin: { y: 0.62 }, colors: ['#fbbf24', '#34d399', '#a78bfa', '#f472b6', '#60a5fa'] }), 260);
      }
      if (data?.biomeBadge) triggerBadge(data.biomeBadge);
    },
    onError: (err) => showToast(err.message, 'error')
  });

  const activateTheme = useMutation({
    mutationFn: (key) => { applyTheme(key); return base44.entities.UserProfile.update(profile.id, { active_theme: key }); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['userProfile'] }); showToast('Theme applied!'); }
  });

  const activateAvatar = useMutation({
    mutationFn: (key) => base44.entities.UserProfile.update(profile.id, { active_avatar: key }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['userProfile'] }); showToast('Avatar set!'); }
  });

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );

  const activeTheme = profile?.active_theme || 'default';
  const biome = getBiome(activeTheme);
  const balance = getBiomeBalance(profile, activeTheme);
  const biomeAvatars = getBiomeAvatars(activeTheme);
  const unlockedAvatars = profile?.unlocked_avatars || ['🌱'];
  const activeAvatar = profile?.active_avatar || '🌱';

  const unlockedThemes = profile?.unlocked_themes || ['default'];
  const unlockedBadges = profile?.unlocked_badges || [];

  const tabs = [
    { key: 'avatars', label: 'Avatars', icon: Smile },
    { key: 'themes', label: 'Biomes', icon: Palette },
    { key: 'badges', label: 'Badges', icon: Award },
  ];

  // Owned avatars that aren't part of the current biome grid (shown so users can still equip them).
  const extraOwned = unlockedAvatars.filter(a => !biomeAvatars.find(b => b.key === a)).filter(a => a !== '🌱' || true);

  return (
    <div className="min-h-screen pb-24">
      <PullToRefreshIndicator isPulling={isPulling} pullDistance={pullDistance} threshold={threshold} />
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-16 left-1/2 -translate-x-1/2 z-[110] px-6 py-3 rounded-full shadow-lg font-semibold text-sm ${toast.type === 'error' ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground'}`}>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <CurrencyIcon theme={activeTheme} className="w-6 h-6 text-primary" />
              {biome.shopName}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Spend your {biome.currency.toLowerCase()}s on cool stuff</p>
          </div>
          <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2">
            <CurrencyIcon theme={activeTheme} className="w-5 h-5 text-primary" />
            <span className="font-bold text-primary text-lg">{balance ?? 0}</span>
            <span className="text-primary/70 text-sm">{biome.currency.toLowerCase()}s</span>
          </div>
        </div>

        {/* Earn info */}
        <Card className="border-0 shadow-sm bg-secondary mb-6">
          <CardContent className="p-4">
            <p className="text-sm text-secondary-foreground font-medium flex items-center gap-1.5">
              <CurrencyIcon theme={activeTheme} className="w-4 h-4" /> How to earn {biome.currency.toLowerCase()}s
            </p>
            <p className="text-xs text-secondary-foreground/80 mt-1">Daily check-in: <strong>+20</strong> · Mood check-in: <strong>+5</strong> · Coping tool: <strong>+10</strong> · Streak bonus: <strong>+5 per day</strong> · Each biome is a fresh economy.</p>
          </CardContent>
        </Card>

        {/* Daily reward */}
        {profile && <DailyRewardCard profile={profile} />}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all ${tab === t.key ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground bg-muted hover:bg-muted/80'}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Avatars — themed by the active biome */}
        {tab === 'avatars' && (
          <>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <span>{biome.currency} Avatars</span>
              <span className="text-muted-foreground/60 normal-case font-normal">— this biome's collection</span>
            </p>
            <div className="grid grid-cols-3 gap-3">
              {biomeAvatars.map((av) => {
                const owned = unlockedAvatars.includes(av.key);
                const active = activeAvatar === av.key;
                const canAfford = balance >= av.cost;
                return (
                  <motion.div key={av.key} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                    <Card className={`border-2 transition-all text-center ${active ? 'border-primary shadow-lg' : 'border-border shadow-sm'}`}>
                      <CardContent className="p-4 flex flex-col items-center">
                        <WinEmoji emoji={getAvatarEmoji(av.key)} size={32} className="mb-2" />
                        <p className="font-semibold text-foreground text-sm">{av.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 mb-3 text-center">{av.description}</p>
                        {owned ? (
                          active ? <Badge className="bg-primary/10 text-primary w-full justify-center">Active</Badge>
                          : <Button size="sm" variant="outline" className="w-full text-primary border-primary/30 text-xs"
                              onClick={() => activateAvatar.mutate(av.key)} disabled={activateAvatar.isPending}>Set Active</Button>
                        ) : (
                          <Button size="sm" disabled={!canAfford || purchaseMutation.isPending}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
                            onClick={() => purchaseMutation.mutate({ type: 'avatar', key: av.key, cost: av.cost })}>
                            {!canAfford ? <><Lock className="w-3 h-3 mr-1" />{av.cost}</> : (
                              <span className="inline-flex items-center gap-1">
                                <CurrencyIcon theme={activeTheme} className="w-3.5 h-3.5" />{av.cost}
                              </span>
                            )}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {/* Owned avatars from other biomes */}
            {extraOwned.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Your Collection</p>
                <div className="flex flex-wrap gap-2">
                  {extraOwned.map((av) => {
                    const active = activeAvatar === av;
                    return (
                      <button key={av} onClick={() => activateAvatar.mutate(av)}
                        className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl border-2 transition-all ${active ? 'border-primary bg-primary/10' : 'border-border bg-muted/40 hover:bg-muted'}`}>
                        <WinEmoji emoji={getAvatarEmoji(av)} size={26} />
                        {active && <span className="text-[9px] font-bold text-primary mt-0.5">Active</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* Themes */}
        {tab === 'themes' && (
          <div className="grid grid-cols-1 gap-4">
            {THEMES.map((theme) => {
              const owned = unlockedThemes.includes(theme.key);
              const active = activeTheme === theme.key;
              const canAfford = balance >= theme.cost;
              return (
                <motion.div key={theme.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className={`border-2 transition-all ${active ? 'border-primary shadow-lg' : 'border-border shadow-md'}`}>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${theme.preview} flex-shrink-0 flex items-center justify-center shadow-inner`}>
                        <WinEmoji emoji={theme.emoji} size={32} className="drop-shadow" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{theme.name}</span>
                          {active && <Badge className="bg-primary/10 text-primary text-xs">Active</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{theme.description}</p>
                        <p className="text-xs text-primary font-medium mt-1 inline-flex items-center gap-1">
                          {theme.cost === 0 ? 'Free' : (<><CurrencyIcon theme={activeTheme} className="w-3.5 h-3.5" /> {theme.cost} {biome.currency.toLowerCase()}s</>)}
                        </p>
                      </div>
                      <div>
                        {owned ? (
                          active ? <CheckCircle className="w-6 h-6 text-primary" />
                          : <Button size="sm" variant="outline" className="text-primary border-primary/30"
                              onClick={() => activateTheme.mutate(theme.key)} disabled={activateTheme.isPending}>Apply</Button>
                        ) : theme.challengeOnly ? (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium">
                            <Lock className="w-3.5 h-3.5" /> Challenge only
                          </div>
                        ) : (
                          <Button size="sm" disabled={!canAfford || purchaseMutation.isPending}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground"
                            onClick={() => purchaseMutation.mutate({ type: 'theme', key: theme.key, cost: theme.cost })}>
                            {!canAfford ? <Lock className="w-3.5 h-3.5" /> : 'Buy'}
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
          <>
          <div className="mb-4">
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-muted-foreground">Collection</span>
              <span className="text-primary">{SHOP_BADGES.filter(b => unlockedBadges.includes(b.key)).length}/{SHOP_BADGES.length} badges</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${Math.round((SHOP_BADGES.filter(b => unlockedBadges.includes(b.key)).length / SHOP_BADGES.length) * 100)}%` }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
          {SHOP_BADGES.map((badge) => {
              const owned = unlockedBadges.includes(badge.key);
              const canAfford = balance >= badge.cost;
              return (
                <motion.div key={badge.key} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <Card className={`border-2 transition-all ${owned ? 'border-primary/30 bg-primary/5' : 'border-border'} shadow-md ${!owned && badge.challengeOnly ? 'opacity-60' : ''}`}>
                    <CardContent className="p-4 text-center">
                      <div className="mb-2 flex justify-center"><WinEmoji emoji={badge.emoji} size={32} /></div>
                      <p className="font-semibold text-foreground text-sm">{badge.name}</p>
                      <p className="text-xs text-muted-foreground mt-1 mb-3">{badge.description}</p>
                      {owned ? (
                        <Badge className="bg-primary/10 text-primary">Owned</Badge>
                      ) : badge.challengeOnly ? (
                        <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground font-medium">
                          <Lock className="w-3 h-3" /> Challenge only
                        </div>
                      ) : (
                        <Button size="sm" disabled={!canAfford || purchaseMutation.isPending}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground w-full text-xs"
                          onClick={() => purchaseMutation.mutate({ type: 'badge', key: badge.key, cost: badge.cost })}>
                          {!canAfford ? <><Lock className="w-3 h-3 mr-1" />{badge.cost}</> : (
                            <span className="inline-flex items-center gap-1">
                              <CurrencyIcon theme={activeTheme} className="w-3.5 h-3.5" />{badge.cost}
                            </span>
                          )}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
          </>
        )}
      </div>
    </div>
  );
}