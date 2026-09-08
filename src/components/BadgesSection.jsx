import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Lock, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';

const BADGE_CATEGORIES = [
  {
    id: 'biomes',
    label: 'Biomes',
    color: 'from-sky-500 to-indigo-500',
    bg: 'from-sky-50 to-indigo-50',
    border: 'border-sky-200',
    textColor: 'text-sky-700',
    badges: ['biome_forest','biome_ocean','biome_lavender','biome_sunrise','biome_midnight','biome_cherry','biome_mint','biome_desert','biome_arctic','biome_sakura','biome_jungle','biome_aurora','biome_rose_gold','biome_storm','biome_autumn','biome_neon','biome_glacier'],
  },
  {
    id: 'starter',
    label: 'Getting Started',
    color: 'from-violet-500 to-purple-600',
    bg: 'from-violet-50 to-purple-50',
    border: 'border-violet-200',
    textColor: 'text-violet-700',
    badges: ['first_flight', 'first_track', 'first_coper', 'first_journal', 'hundred_club'],
  },
  {
    id: 'streaks',
    label: 'Streaks',
    color: 'from-orange-400 to-red-500',
    bg: 'from-orange-50 to-red-50',
    border: 'border-orange-200',
    textColor: 'text-orange-700',
    badges: ['streak_3', 'steady_wings', 'streak_14', 'streak_21', 'dedication_dove', 'streak_60', 'streak_100', 'year_in_flight'],
  },
  {
    id: 'tracking',
    label: 'Daily Tracking',
    color: 'from-blue-500 to-cyan-500',
    bg: 'from-blue-50 to-cyan-50',
    border: 'border-blue-200',
    textColor: 'text-blue-700',
    badges: ['week_warrior', 'tracker_champion', 'mood_master', 'tracker_200'],
  },
  {
    id: 'journaling',
    label: 'Journaling',
    color: 'from-pink-500 to-rose-500',
    bg: 'from-pink-50 to-rose-50',
    border: 'border-pink-200',
    textColor: 'text-pink-700',
    badges: ['week_journal', 'nest_builder', 'journal_50', 'journal_master'],
  },
  {
    id: 'coping',
    label: 'Coping Tools',
    color: 'from-green-500 to-emerald-500',
    bg: 'from-green-50 to-emerald-50',
    border: 'border-green-200',
    textColor: 'text-green-700',
    badges: [
      'first_coper', 'calm_navigator', 'coping_pro', 'wind_rider', 'coping_legend',
      'breath_master', 'deep_breather', 'belly_breath', 'grounded', 'muscle_master',
      'zen_master', 'move_it', 'gratitude_guru', 'affirmation_seeker', 'nature_lover',
      'outdoor_explorer', 'ice_feather', 'tapper', 'body_scanner', 'creative_soul',
      'worry_warrior', 'walking_wise', 'scent_seeker', 'helper_heart', 'laugh_lover',
      'sleep_sage', 'pomodoro_pro', 'cold_plunger', 'power_poser', 'strengths_finder',
      'detox_hero',
    ],
  },
  {
    id: 'social',
    label: 'Social & Connection',
    color: 'from-fuchsia-500 to-pink-500',
    bg: 'from-fuchsia-50 to-pink-50',
    border: 'border-fuchsia-200',
    textColor: 'text-fuchsia-700',
    badges: ['social_sparrow', 'social_butterfly', 'brave_beak', 'kind_wings', 'value_flyer'],
  },
  {
    id: 'learning',
    label: 'Learning',
    color: 'from-amber-500 to-yellow-500',
    bg: 'from-amber-50 to-yellow-50',
    border: 'border-amber-200',
    textColor: 'text-amber-700',
    badges: ['feather_finder', 'study_5', 'bookworm', 'sky_scholar', 'wisdom_wing'],
  },
  {
    id: 'milestones',
    label: 'Milestones',
    color: 'from-yellow-400 to-amber-500',
    bg: 'from-yellow-50 to-amber-50',
    border: 'border-yellow-300',
    textColor: 'text-yellow-800',
    badges: ['five_hundred', 'golden_feather', 'two_thousand', 'diamond_wings', 'platinum_wings', 'resilient_soul', 'cloud_breaker'],
  },
  {
    id: 'weekly_challenges',
    label: 'Weekly Challenges',
    color: 'from-violet-500 to-fuchsia-500',
    bg: 'from-violet-50 to-fuchsia-50',
    border: 'border-violet-200',
    textColor: 'text-violet-700',
    badges: ['breath_challenger', 'sleep_tracker_champion', 'weekly_writer_challenge', 'tracker_challenger', 'coping_challenger'],
  },
];

const ALL_BADGES = {
  // Biome unlock badges (Calm Sky is the free starter biome — no badge for it)
  'biome_forest': { name: 'Forest Mist Biome', icon: '🌲', description: 'Unlocked the Forest Mist biome' },
  'biome_ocean': { name: 'Deep Ocean Biome', icon: '🌊', description: 'Unlocked the Deep Ocean biome' },
  'biome_lavender': { name: 'Lavender Dream Biome', icon: '🌸', description: 'Unlocked the Lavender Dream biome' },
  'biome_sunrise': { name: 'Sunrise Gold Biome', icon: '🌅', description: 'Unlocked the Sunrise Gold biome' },
  'biome_midnight': { name: 'Midnight Focus Biome', icon: '🌙', description: 'Unlocked the Midnight Focus biome' },
  'biome_cherry': { name: 'Cherry Blossom Biome', icon: '🌸', description: 'Unlocked the Cherry Blossom biome' },
  'biome_mint': { name: 'Fresh Mint Biome', icon: '🍃', description: 'Unlocked the Fresh Mint biome' },
  'biome_desert': { name: 'Desert Sand Biome', icon: '🏜️', description: 'Unlocked the Desert Sand biome' },
  'biome_arctic': { name: 'Arctic Frost Biome', icon: '❄️', description: 'Unlocked the Arctic Frost biome' },
  'biome_sakura': { name: 'Sakura Night Biome', icon: '🌸', description: 'Unlocked the Sakura Night biome' },
  'biome_jungle': { name: 'Jungle Deep Biome', icon: '🌴', description: 'Unlocked the Jungle Deep biome' },
  'biome_aurora': { name: 'Aurora Borealis Biome', icon: '🌌', description: 'Unlocked the Aurora Borealis biome' },
  'biome_rose_gold': { name: 'Rose Gold Biome', icon: '✨', description: 'Unlocked the Rose Gold biome' },
  'biome_storm': { name: 'Stormy Seas Biome', icon: '⛈️', description: 'Unlocked the Stormy Seas biome' },
  'biome_autumn': { name: 'Autumn Leaves Biome', icon: '🍂', description: 'Unlocked the Autumn Leaves biome' },
  'biome_neon': { name: 'Neon City Biome', icon: '🌃', description: 'Unlocked the Neon City biome' },
  'biome_glacier': { name: 'Glacier Blue Biome', icon: '🧊', description: 'Unlocked the Glacier Blue biome' },

  'first_flight': { name: 'First Flight', icon: '🕊️', description: 'Logged in for the first time' },
  'first_track': { name: 'First Steps', icon: '👣', description: 'Completed first daily tracker' },
  'week_warrior': { name: 'Week Warrior', icon: '🗓️', description: '7 daily trackers done' },
  'feather_finder': { name: 'Feather Finder', icon: '🪶', description: 'Read 1 study' },
  'steady_wings': { name: 'Steady Wings', icon: '🦅', description: '7-day streak' },
  'dedication_dove': { name: 'Dedication Dove', icon: '🕊️', description: '30-day streak' },
  'sky_scholar': { name: 'Sky Scholar', icon: '📚', description: '25 studies read' },
  'wisdom_wing': { name: 'Wisdom Wing', icon: '📖', description: '50 studies read' },
  'calm_navigator': { name: 'Calm Navigator', icon: '🧘', description: '10 coping tools tried' },
  'nest_builder': { name: 'Nest Builder', icon: '🏡', description: '30 journal entries' },
  'wind_rider': { name: 'Wind Rider', icon: '🌬️', description: '50 coping tools tried' },
  'ice_feather': { name: 'Ice Feather', icon: '❄️', description: 'Temperature reset 5×' },
  'value_flyer': { name: 'Value Flyer', icon: '🎯', description: 'Worst-Best-Likely 10×' },
  'brave_beak': { name: 'Brave Beak', icon: '🦜', description: 'Named emotions 20×' },
  'kind_wings': { name: 'Kind Wings', icon: '💝', description: 'Self-compassion 10×' },
  'social_sparrow': { name: 'Social Sparrow', icon: '🐦', description: '10 micro-connections' },
  'golden_feather': { name: 'Golden Feather', icon: '✨', description: '1000 points earned' },
  'diamond_wings': { name: 'Diamond Wings', icon: '💎', description: '5000 points earned' },
  'tracker_champion': { name: 'Tracker Champion', icon: '📊', description: '50 daily trackers' },
  'journal_master': { name: 'Journal Master', icon: '✍️', description: '100 journal entries' },
  'cloud_breaker': { name: 'Cloud Breaker', icon: '⛅', description: 'Improved burnout score' },
  'year_in_flight': { name: 'Year in Flight', icon: '🎂', description: '1 year on the app' },
  'first_coper': { name: 'First Coper', icon: '🌱', description: 'First coping tool tried' },
  'coping_pro': { name: 'Coping Pro', icon: '🌿', description: '25 coping tools tried' },
  'first_journal': { name: 'Dear Diary', icon: '📓', description: 'First journal entry' },
  'week_journal': { name: 'Weekly Writer', icon: '✏️', description: '7 journal entries' },
  'bookworm': { name: 'Bookworm', icon: '🐛', description: '10 studies read' },
  'streak_3': { name: 'Hat Trick', icon: '🎩', description: '3-day streak' },
  'mood_master': { name: 'Mood Master', icon: '🎭', description: '50 mood check-ins' },
  'hundred_club': { name: '100 Club', icon: '💯', description: '100 points earned' },
  'social_butterfly': { name: 'Social Butterfly', icon: '🦋', description: '5 micro-connections' },
  'breath_master': { name: 'Breath Master', icon: '💨', description: 'Box breathing 10×' },
  'nature_lover': { name: 'Nature Lover', icon: '🌿', description: 'Get Outside 5×' },
  'gratitude_guru': { name: 'Gratitude Guru', icon: '🙏', description: 'Gratitude journaling 5×' },
  'streak_14': { name: 'Fortnight Force', icon: '🌙', description: '14-day streak' },
  'streak_21': { name: 'Triple Week', icon: '🌟', description: '21-day streak' },
  'streak_60': { name: 'Two Months Strong', icon: '🏆', description: '60-day streak' },
  'five_hundred': { name: 'High Flyer', icon: '🚀', description: '500 points earned' },
  'two_thousand': { name: 'Sky High', icon: '☁️', description: '2000 points earned' },
  'platinum_wings': { name: 'Platinum Wings', icon: '🌈', description: '10000 points earned' },
  'deep_breather': { name: 'Deep Breather', icon: '🫁', description: '4-7-8 breathing 5×' },
  'belly_breath': { name: 'Belly Breather', icon: '🌊', description: 'Belly breathing 5×' },
  'muscle_master': { name: 'Muscle Master', icon: '💪', description: 'PMR 5×' },
  'grounded': { name: 'Grounded', icon: '🌍', description: '5-4-3-2-1 grounding 5×' },
  'affirmation_seeker': { name: 'Affirmation Seeker', icon: '🌺', description: 'Affirmations 5×' },
  'zen_master': { name: 'Zen Master', icon: '🧘', description: 'Meditation 10×' },
  'move_it': { name: 'Move It!', icon: '🏃', description: 'Movement 5×' },
  'outdoor_explorer': { name: 'Outdoor Explorer', icon: '🌳', description: 'Get Outside 10×' },
  'scent_seeker': { name: 'Scent Seeker', icon: '🌸', description: 'Aromatherapy 3×' },
  'helper_heart': { name: 'Helper Heart', icon: '❤️', description: 'Helped someone 3×' },
  'laugh_lover': { name: 'Laugh Lover', icon: '😂', description: 'Laughter therapy 5×' },
  'sleep_sage': { name: 'Sleep Sage', icon: '😴', description: 'Sleep hygiene 3×' },
  'coping_legend': { name: 'Coping Legend', icon: '🦁', description: '100 coping tools tried' },
  'study_5': { name: 'Study Buddy', icon: '📝', description: '5 studies read' },
  'detox_hero': { name: 'Detox Hero', icon: '📵', description: 'Tech detox 3×' },
  'streak_100': { name: 'Centurion', icon: '💫', description: '100-day streak' },
  'tapper': { name: 'Tapper', icon: '✋', description: 'EFT Tapping 3×' },
  'body_scanner': { name: 'Body Scanner', icon: '🔍', description: 'Body scan meditation 5×' },
  'pomodoro_pro': { name: 'Pomodoro Pro', icon: '🍅', description: 'Pomodoro technique 5×' },
  'creative_soul': { name: 'Creative Soul', icon: '🎨', description: 'Creative expression 5×' },
  'worry_warrior': { name: 'Worry Warrior', icon: '⚔️', description: 'Worry time 5×' },
  'walking_wise': { name: 'Walking Wise', icon: '🚶', description: 'Walking meditation 3×' },
  'resilient_soul': { name: 'Resilient Soul', icon: '🌻', description: '200 total activities' },
  'tracker_200': { name: 'Consistent Tracker', icon: '📈', description: '200 daily trackers' },
  'journal_50': { name: 'Journal Devotee', icon: '📒', description: '50 journal entries' },
  'cold_plunger': { name: 'Cold Plunger', icon: '🧊', description: 'Cold shower 5×' },
  'power_poser': { name: 'Power Poser', icon: '💥', description: 'Power posing 5×' },
  'strengths_finder': { name: 'Strengths Finder', icon: '🌟', description: 'Strengths reflection 5×' },
  // Weekly challenge reward badges (awarded when a weekly challenge is claimed)
  'breath_challenger': { name: 'Breath Challenger', icon: '💨', description: 'Completed the Box Breathing weekly challenge' },
  'sleep_tracker_champion': { name: 'Sleep Champion', icon: '🌙', description: 'Completed the 5-night sleep tracking challenge' },
  'weekly_writer_challenge': { name: 'Weekly Wordsmith', icon: '✍️', description: 'Completed the 3-journal weekly challenge' },
  'tracker_challenger': { name: 'Tracker Champion', icon: '📊', description: 'Completed the 5-day tracker weekly challenge' },
  'coping_challenger': { name: 'Coping Master', icon: '🌿', description: 'Completed the 4-coping-tool weekly challenge' },
};

function BadgeCard({ badgeKey, earned, onSelect }) {
  const badge = ALL_BADGES[badgeKey];
  if (!badge) return null;
  return (
    <motion.button
      whileHover={earned ? { scale: 1.08, y: -3 } : { scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      onClick={() => onSelect({ ...badge, key: badgeKey, earned })}
      className={`relative flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center transition-all ${
        earned
          ? 'bg-white shadow-md border-2 border-amber-200'
          : 'bg-white/40 border border-slate-200/60'
      }`}
    >
      {earned && (
        <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center shadow-sm">
          <span className="text-[8px]">✓</span>
        </div>
      )}
      <WinEmoji emoji={badge.icon} size={28} className={earned ? '' : 'grayscale opacity-40'} />
      <p className={`text-[9px] font-bold leading-tight line-clamp-2 ${earned ? 'text-slate-700' : 'text-slate-400'}`}>
        {earned ? badge.name : <Lock className="w-2.5 h-2.5 mx-auto text-slate-300 mt-0.5" />}
      </p>
    </motion.button>
  );
}

export default function BadgesSection({ earnedBadges }) {
  const [openCategory, setOpenCategory] = useState(null);
  const [selected, setSelected] = useState(null);
  const totalEarned = earnedBadges.length;
  const totalBadges = Object.keys(ALL_BADGES).length;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-sm">
            <Trophy className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-800">Your Badges</h2>
            <p className="text-[11px] text-slate-400">{totalEarned} of {totalBadges} unlocked</p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="flex-1 mx-4">
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(totalEarned / totalBadges) * 100}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-500"
            />
          </div>
        </div>
        <span className="text-xs font-bold text-amber-600">{Math.round((totalEarned / totalBadges) * 100)}%</span>
      </div>

      {/* Categories */}
      <div className="space-y-3">
        {BADGE_CATEGORIES.map((cat) => {
          const catEarned = cat.badges.filter(b => earnedBadges.includes(b)).length;
          const isOpen = openCategory === cat.id;
          return (
            <div key={cat.id} className={`rounded-2xl overflow-hidden border ${cat.border} bg-gradient-to-r ${cat.bg}`}>
              <button
                onClick={() => setOpenCategory(isOpen ? null : cat.id)}
                className="w-full flex items-center justify-between px-4 py-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base font-black text-slate-800">{cat.label}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/70 ${cat.textColor}`}>
                    {catEarned}/{cat.badges.length}
                  </span>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-5 gap-2 px-4 pb-4">
                      {cat.badges.map(key => (
                        <BadgeCard
                          key={key}
                          badgeKey={key}
                          earned={earnedBadges.includes(key)}
                          onSelect={setSelected}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Badge detail popup */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', bounce: 0.3 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl text-center"
            >
              <div className={`w-20 h-20 mx-auto mb-3 rounded-2xl flex items-center justify-center shadow-lg ${selected.earned ? 'bg-gradient-to-br from-amber-100 to-yellow-200' : 'bg-slate-100'}`}>
                <WinEmoji emoji={selected.icon} size={40} className={selected.earned ? '' : 'grayscale opacity-40'} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-1">{selected.name}</h3>
              <p className="text-sm text-slate-500 mb-4">{selected.description}</p>
              {selected.earned
                ? <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-700 font-bold text-sm px-4 py-2 rounded-full"><Sparkles className="w-3.5 h-3.5" /> Earned!</div>
                : <div className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-500 font-semibold text-sm px-4 py-2 rounded-full"><Lock className="w-3.5 h-3.5" /> Not yet unlocked</div>
              }
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}