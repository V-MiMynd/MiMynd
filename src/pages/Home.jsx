import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Brain, AlertCircle, Phone, Zap, Sparkles, ChevronRight, Star } from 'lucide-react';
import SchoolEventMode from '@/components/SchoolEventMode';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import EmergencyContactsCard from '@/components/EmergencyContactsCard';
import CrisisBanner from '@/components/CrisisBanner';
import { detectTopics } from '@/lib/crisisTopics';
import useCrisisSignals from '@/hooks/useCrisisSignals';
import BurnoutWarningCard from '@/components/BurnoutWarningCard';
import SchoolCheckCard from '@/components/SchoolCheckCard';
import RecoveryScore from '@/components/RecoveryScore';
import WeeklySummary from '@/components/WeeklySummary';
import StressedCopingHighlight from '@/components/StressedCopingHighlight';
import { CurrencyIcon, getBiomeBalance, getBiome, ICON_EMOJI } from '@/lib/biomeCurrency';
import WinEmoji from '@/components/WinEmoji';
import CrisisAlertCard from '@/components/CrisisAlertCard';
import NotMedicalAdvice from '@/components/NotMedicalAdvice';
import BiomePortalWindow from '@/components/BiomePortalWindow';
import BiomePortal from '@/components/BiomePortal';
import { detectCrisis } from '@/lib/crisisKeywords';
import usePullToRefresh from '@/hooks/usePullToRefresh';
import PullToRefreshIndicator from '@/components/PullToRefreshIndicator';

const quotes = [
  "You are braver than you believe.",
  "Progress > perfection. Always.",
  "It's okay to not be okay.",
  "Your mental health is a priority, not a luxury.",
  "Small steps forward are still steps forward.",
  "Healing is not linear.",
  "Nothing blooms all year. Be patient with yourself.",
  "You are worthy of rest.",
  "One day at a time.",
  "Asking for help is a sign of strength.",
  "You've survived 100% of your bad days so far.",
  "Feelings are visitors — let them come and go.",
  "You don't have to earn rest.",
  "Every storm runs out of rain.",
  "You are not your thoughts.",
  "Rest IS productive.",
  "You're doing better than you think.",
  "Your feelings are valid. Always.",
  "Growth feels uncomfortable — that means it's working.",
  "You matter more than your productivity.",
];

const VIBES = [
  { emoji: '😌', label: 'Calm', mood: 'okay' },
  { emoji: '😤', label: 'Stressed', mood: 'low' },
  { emoji: '😔', label: 'Low', mood: 'struggling' },
  { emoji: '🔥', label: 'Motivated', mood: 'great' },
  { emoji: '😴', label: 'Tired', mood: 'okay' },
  { emoji: '😊', label: 'Good', mood: 'good' },
];

function calcJournalStreak(journals) {
  if (!journals || journals.length === 0) return 0;
  const days = new Set(journals.map(j => j.created_date ? new Date(j.created_date).toLocaleDateString('en-CA') : null).filter(Boolean));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i <= 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (days.has(d.toLocaleDateString('en-CA'))) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

function HeroSection({ user, userProfile, todayTracker, journals }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = userProfile?.username || user?.full_name?.split(' ')[0] || 'there';
  const streak = userProfile?.current_streak || 0;
  const leaves = getBiomeBalance(userProfile);
  const journalStreak = calcJournalStreak(journals);

  return (
    <div className="relative overflow-hidden rounded-3xl mb-5 bg-primary lily-hero">
      {/* Animated blobs */}
      <motion.div
        className="absolute top-0 right-0 w-40 h-40 rounded-full"
        style={{ background: 'radial-gradient(circle, white 0%, transparent 70%)', transform: 'translate(30%, -30%)' }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.18, 0.28, 0.18] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 left-0 w-32 h-32 rounded-full"
        style={{ background: 'radial-gradient(circle, white 0%, transparent 70%)', transform: 'translate(-30%, 30%)' }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.12, 0.22, 0.12] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />

      <div className="relative p-5 pb-4">
        <div className="flex items-start justify-between mb-3 gap-2">
          <div className="min-w-0">
            <p className="text-white/70 text-sm font-medium flex items-center gap-1">{greeting} <WinEmoji emoji="👋" size={14} className="inline-block align-middle" /></p>
            <h1 className="text-white text-2xl font-black mt-0.5 leading-tight truncate">{name}</h1>
          </div>
          <div className="flex-shrink-0">
            <div className="flex items-center gap-1 bg-white/20 backdrop-blur rounded-2xl px-3 py-2">
              <CurrencyIcon profile={userProfile} className="w-4 h-4 text-white" />
              <span className="text-white font-black text-base">{leaves}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {(() => {
            const biome = getBiome(userProfile?.active_theme || 'default');
            const biomeEmoji = ICON_EMOJI[biome.icon] || '✨';
            return (
              <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur rounded-2xl px-3 py-2">
                <WinEmoji emoji={biomeEmoji} size={16} />
                <span className="text-white font-bold text-sm">{biome.biomeName} Biome</span>
              </div>
            );
          })()}
          {streak > 0 && (
            <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur rounded-2xl px-3 py-2">
              <WinEmoji emoji="🔥" size={16} className="inline-block align-middle" />
              <span className="text-white font-bold text-sm">{streak}d streak</span>
            </div>
          )}
          {journalStreak > 0 && (
            <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur rounded-2xl px-3 py-2">
              <WinEmoji emoji="✍️" size={16} className="inline-block align-middle" />
              <span className="text-white font-bold text-sm">{journalStreak}d journaling</span>
            </div>
          )}
          {todayTracker ? (
            <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur rounded-2xl px-3 py-2">
              <WinEmoji emoji="✅" size={16} className="inline-block align-middle" />
              <span className="text-white font-bold text-sm">Checked in</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-white/30 backdrop-blur rounded-2xl px-3 py-2 border border-white/40 animate-pulse">
              <WinEmoji emoji="⚡" size={16} className="inline-block align-middle" />
              <span className="text-white font-bold text-sm">Check in today</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuickVibeCheck({ todayTracker }) {
  const [selected, setSelected] = useState(null);
  const [saved, setSaved] = useState(false);
  const queryClient = useQueryClient();

  const saveMood = useMutation({
    mutationFn: (vibe) => base44.entities.MoodEntry.create({ mood: vibe.mood, activities: [vibe.label.toLowerCase()] }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moodEntries'] });
      setSaved(true);
    },
  });

  const handleSelect = (vibe) => {
    if (saved || saveMood.isPending) return;
    setSelected(vibe.label);
    saveMood.mutate(vibe);
  };

  if (todayTracker && !selected) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
      <p className="text-sm font-bold text-slate-600 mb-3 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-violet-500" />
        How are you feeling right now?
      </p>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {VIBES.map((v) => (
          <button
            key={v.label}
            onClick={() => handleSelect(v)}
            className={`flex-shrink-0 flex flex-col items-center gap-1 px-4 py-3 max-md:min-h-[60px] max-md:px-5 max-md:py-4 rounded-2xl font-semibold text-xs transition-all ${
              selected === v.label
                ? 'bg-violet-600 text-white scale-105 shadow-lg shadow-violet-300'
                : 'bg-white text-slate-600 shadow-sm hover:shadow-md hover:scale-105'
            }`}
          >
            <WinEmoji emoji={v.emoji} size={28} />
            {v.label}
          </button>
        ))}
      </div>
      {selected && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
          {saved ? (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-2xl px-4 py-3">
              <span className="text-green-600 text-sm font-semibold">✓ Saved!</span>
              <Link to={createPageUrl('Feelings')} className="ml-auto text-xs text-violet-600 font-semibold flex items-center gap-1">
                Track it fully <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-center bg-violet-50 border border-violet-200 rounded-2xl px-4 py-3">
              <span className="text-xs text-violet-500">Saving…</span>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}

export default function Home() {
  const [portalOpen, setPortalOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * quotes.length));

  const queryClient = useQueryClient();
  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['dailyTrackers'] });
    queryClient.invalidateQueries({ queryKey: ['todayTracker'] });
    queryClient.invalidateQueries({ queryKey: ['moodEntries'] });
    queryClient.invalidateQueries({ queryKey: ['journalEntries'] });
    queryClient.invalidateQueries({ queryKey: ['emergencyContacts'] });
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
  }, [queryClient]);
  const { isPulling, pullDistance, threshold } = usePullToRefresh(handleRefresh);

  useEffect(() => {
    const t = setInterval(() => setQuoteIdx(i => (i + 1) % quotes.length), 10000);
    return () => clearInterval(t);
  }, []);

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me(), retry: false });

  const { data: userProfile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      if (!user) return null;
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles.length > 0 ? profiles[0] : null;
    },
    enabled: !!user
  });

  const { data: dailyTrackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.filter({ created_by: user.email }, '-date', 30),
    enabled: !!user
  });

  const { data: journals = [] } = useQuery({
    queryKey: ['journalEntries'],
    queryFn: () => base44.entities.JournalEntry.filter({ created_by: user.email }, '-created_date', 100),
    enabled: !!user
  });

  const { data: moodEntries = [] } = useQuery({
    queryKey: ['moodEntries'],
    queryFn: () => base44.entities.MoodEntry.filter({ created_by: user.email }, '-created_date', 30),
    enabled: !!user
  });

  const { data: todayTracker } = useQuery({
    queryKey: ['todayTracker'],
    queryFn: async () => {
      const trackers = await base44.entities.DailyTracker.filter({ created_by: user.email, date: new Date().toISOString().split('T')[0] });
      return trackers.length > 0 ? trackers[0] : null;
    },
    enabled: !!user
  });

  const { data: emergencyContacts = [] } = useQuery({
    queryKey: ['emergencyContacts'],
    queryFn: () => base44.entities.EmergencyContact.filter({ created_by: user.email }, 'sort_order', 5),
    enabled: !!user
  });

  const { showBanner } = useCrisisSignals({ journals, dailyTrackers, moodEntries, contacts: emergencyContacts });

  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  threeDaysAgo.setHours(0, 0, 0, 0);
  const recentTrackers = dailyTrackers.filter(t => t.date && new Date(t.date + 'T00:00:00') >= threeDaysAgo);

  // Daily push reminders are now delivered server-side by the sendPushReminders
  // function (invoked hourly by the DailyReminderDispatch workflow), so no
  // client-side scheduling is needed here.

  const recentCrisisJournal = (journals || []).slice(0, 5).find(j =>
    detectCrisis((j.title || '') + ' ' + (j.content || ''))
  );
  // Topics the recent writing points at, so the banner only offers a line for a
  // specific problem when that problem is actually what is going on.
  const crisisTopics = detectTopics(
    (journals || []).slice(0, 10).map(j => `${j.title || ''} ${j.content || ''}`).join(' ')
  );
  const [crisisDismissed, setCrisisDismissed] = useState(() =>
    localStorage.getItem('crisisAlertDismissed') === new Date().toDateString()
  );

  const quickActions = [
    { label: 'How I feel', emoji: '💭', href: createPageUrl('Feelings'), color: 'bg-primary', textColor: 'text-primary-foreground' },
    { label: 'Chill out', emoji: '🧘', href: createPageUrl('CopingMechanisms'), color: 'bg-accent', textColor: 'text-accent-foreground' },
    { label: 'Vent it', emoji: '✍️', href: createPageUrl('Feelings'), color: 'bg-primary', textColor: 'text-primary-foreground' },
    { label: 'Get help', emoji: '💬', href: createPageUrl('CrisisSupport'), color: 'bg-accent', textColor: 'text-accent-foreground' },
    {
      label: 'Emergency',
      emoji: '📞',
      color: 'bg-rose-500',
      textColor: 'text-white',
      onClick: () => document.getElementById('emergency-contacts')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    },
    { label: 'Your feedback', emoji: '💌', href: '/FeedbackImpact', color: 'bg-secondary', textColor: 'text-secondary-foreground' },
  ];

  return (
    <div className="min-h-screen relative lily-home">
      <div className="relative z-10 max-w-2xl mx-auto px-4 pt-6 pb-28">

        <PullToRefreshIndicator isPulling={isPulling} pullDistance={pullDistance} threshold={threshold} />

        {/* Hero */}
        <HeroSection user={user} userProfile={userProfile} todayTracker={todayTracker} journals={journals} />

        {showBanner && <CrisisBanner topics={crisisTopics} />}

        {!showBanner && recentCrisisJournal && !crisisDismissed && (
          <CrisisAlertCard
            onDismiss={() => {
              localStorage.setItem('crisisAlertDismissed', new Date().toDateString());
              setCrisisDismissed(true);
            }}
          />
        )}

        {/* Daily Check-in CTA — most important, show first if not done */}
        {!todayTracker && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-5">
            <Link to={createPageUrl('Feelings')}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="relative overflow-hidden rounded-3xl p-5 cursor-pointer bg-accent shadow-lg hover:shadow-xl transition-shadow lily-checkin"
              >
                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20"><WinEmoji emoji="⚡" size={56} /></div>
                <p className="text-accent-foreground/80 text-xs font-semibold uppercase tracking-widest mb-1">Daily Check-in</p>
                <h2 className="text-accent-foreground font-black text-xl mb-1">How are you really doing?</h2>
                <p className="text-accent-foreground/70 text-sm">Mood, sleep, stress — takes 2 mins</p>
                <div className="mt-3 inline-flex items-center gap-1 bg-black/10 rounded-full px-3 py-1">
                  <Zap className="w-3 h-3 text-accent-foreground" />
                  <span className="text-accent-foreground text-xs font-bold inline-flex items-center gap-1">
                    <CurrencyIcon profile={userProfile} className="w-3 h-3 text-accent-foreground" />+20 when done
                  </span>
                </div>
              </motion.div>
            </Link>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-5">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Quick Actions</p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5 max-md:gap-3 lily-actions">
            {quickActions.map((action, i) => {
              const tile = (
                <motion.div
                  whileHover={{ scale: 1.1, y: -3 }}
                  whileTap={{ scale: 0.93 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                  className={`rounded-2xl p-3 max-md:py-4 max-md:min-h-[64px] max-md:flex max-md:flex-col max-md:justify-center text-center cursor-pointer shadow-md hover:shadow-lg ${action.color}`}
                >
                  <WinEmoji emoji={action.emoji} size={28} className="block mb-1 mx-auto" />
                  <p className={`text-xs font-bold leading-tight ${action.textColor}`}>{action.label}</p>
                </motion.div>
              );
              return (
                <motion.div key={action.label} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.06 }}>
                  {action.href ? (
                    <Link to={action.href}>{tile}</Link>
                  ) : (
                    <button type="button" onClick={action.onClick} className="w-full" aria-label={action.label}>
                      {tile}
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Biome Portal Window — companion pet, wellness-first ordering */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="mb-5">
          <BiomePortalWindow
            themeKey={userProfile?.active_theme || 'default'}
            moodEntries={moodEntries}
            todayTracker={todayTracker}
            onOpen={() => setPortalOpen(true)}
          />
        </motion.div>

        {/* School Mode */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-5">
          <SchoolEventMode />
        </motion.div>

        {/* The user's school calendar — planned breaks, days off and exam weeks */}
        <SchoolCheckCard profile={userProfile} />

        {/* Stressed Coping Highlight — contextual, show when relevant */}
        {moodEntries.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="mb-5">
            <StressedCopingHighlight moodEntries={moodEntries} />
          </motion.div>
        )}

        {/* Burnout Warning — urgent, show before general stats */}
        {recentTrackers.length >= 3 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mb-5">
            <BurnoutWarningCard trackers={dailyTrackers} />
          </motion.div>
        )}

        {/* Emergency Contacts */}
        {user && (
          <motion.div id="emergency-contacts" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-5 scroll-mt-6">
            <EmergencyContactsCard contacts={emergencyContacts} />
          </motion.div>
        )}

        {/* Weekly Summary */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mb-5">
          <WeeklySummary moodEntries={moodEntries} trackers={dailyTrackers} userEmail={user?.email} />
        </motion.div>

        {/* Recovery Score */}
        {dailyTrackers.length >= 3 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-5">
            <RecoveryScore trackers={dailyTrackers} journals={journals} />
          </motion.div>
        )}

        {/* Quote Card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mb-5">
          <motion.div
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="relative overflow-hidden rounded-3xl p-5 bg-accent shadow-md hover:shadow-lg transition-shadow lily-quote"
          >
            <div className="absolute top-2 right-3 opacity-10"><WinEmoji emoji="✨" size={44} /></div>
            <Star className="w-4 h-4 text-accent-foreground/60 mb-2" />
            <AnimatePresence mode="wait">
              <motion.p
                key={quoteIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="text-accent-foreground font-bold text-base leading-snug"
              >
                "{quotes[quoteIdx]}"
              </motion.p>
            </AnimatePresence>
            <p className="text-accent-foreground/40 text-xs mt-3">MiMynd daily reminder</p>
          </motion.div>
        </motion.div>



        {/* Crisis Resources */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <div className="rounded-3xl overflow-hidden bg-primary">
            <div className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-violet-300 flex-shrink-0" />
                <p className="text-white font-bold text-sm">Need urgent support?</p>
              </div>
              <p className="text-white/60 text-xs mb-3 flex items-center gap-1">You're not alone — reach out anytime <WinEmoji emoji="💜" size={14} className="inline-block align-middle" /></p>
              <div className="space-y-2">
                <a href="tel:988" className="flex items-center justify-between p-3 max-md:py-4 max-md:min-h-[52px] bg-white/10 rounded-2xl hover:bg-white/20 transition-all">
                  <span className="text-white/90 font-semibold text-sm">988 Suicide & Crisis Lifeline</span>
                  <Phone className="w-4 h-4 text-violet-300" />
                </a>
                <a href="sms:741741" className="flex items-center justify-between p-3 max-md:py-4 max-md:min-h-[52px] bg-white/10 rounded-2xl hover:bg-white/20 transition-all">
                  <span className="text-white/90 font-semibold text-sm">Text HELLO to 741741</span>
                  <MessageSquare className="w-4 h-4 text-violet-300" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        <NotMedicalAdvice className="mb-5" />

      </div>

      {/* Full-screen Biome Portal */}
      <BiomePortal
        isOpen={portalOpen}
        onClose={() => setPortalOpen(false)}
        themeKey={userProfile?.active_theme || 'default'}
        moodEntries={moodEntries}
        todayTracker={todayTracker}
      />
    </div>
  );
}