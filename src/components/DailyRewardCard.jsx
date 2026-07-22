import React from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, Check } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getBiome, addBiomeCurrency, CurrencyIcon } from '@/lib/biomeCurrency';

const REWARD = 15;

function todayStr() { return new Date().toISOString().split('T')[0]; }
function yesterdayStr() {
  const d = new Date(); d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

export default function DailyRewardCard({ profile }) {
  const queryClient = useQueryClient();
  const theme = profile?.active_theme || 'default';
  const biome = getBiome(theme);
  const today = todayStr();
  const lastClaim = profile?.last_daily_reward;
  const claimedToday = lastClaim === today;
  const streak = profile?.daily_reward_streak || 0;
  const filled = streak > 0 ? ((streak - 1) % 7) + 1 : 0;

  const claim = useMutation({
    mutationFn: async () => {
      const newStreak = (lastClaim === yesterdayStr()) ? streak + 1 : 1;
      const res = addBiomeCurrency(profile, REWARD, theme);
      await base44.entities.UserProfile.update(profile.id, {
        balances: res.balances,
        last_daily_reward: today,
        daily_reward_streak: newStreak,
      });
      return { newStreak };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      confetti({
        particleCount: 80, spread: 60, origin: { y: 0.4 },
        colors: ['#fbbf24', '#34d399', '#a78bfa', '#f472b6'],
      });
    },
  });

  const dotActive = claimedToday ? 'bg-primary' : 'bg-white';
  const dotIdle = claimedToday ? 'bg-primary/20' : 'bg-white/25';

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
      <div className={`relative overflow-hidden rounded-3xl p-4 shadow-sm ${claimedToday ? 'bg-secondary' : 'bg-primary'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${claimedToday ? 'bg-muted' : 'bg-white/20'}`}>
            {claimedToday
              ? <Check className="w-6 h-6 text-muted-foreground" />
              : <Gift className="w-6 h-6 text-white" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className={`font-bold text-sm ${claimedToday ? 'text-foreground' : 'text-white'}`}>
              {claimedToday ? 'Daily reward claimed!' : 'Daily reward ready!'}
            </p>
            <p className={`text-xs truncate ${claimedToday ? 'text-muted-foreground' : 'text-white/70'}`}>
              {claimedToday
                ? `Come back tomorrow · ${streak} day streak`
                : `Tap to claim +${REWARD} ${biome.currency.toLowerCase()}s`}
            </p>
          </div>
          {claimedToday ? (
            <div className="flex items-center gap-1 text-xs font-bold text-primary">
              <WinEmoji emoji="🔥" size={16} className="inline-block align-middle" />{streak}
            </div>
          ) : (
            <motion.button
              whileTap={{ scale: 0.9 }}
              disabled={claim.isPending}
              onClick={() => claim.mutate()}
              className="bg-white text-primary font-bold text-xs px-4 py-2 rounded-xl shadow active:scale-95"
            >
              {claim.isPending ? '…' : 'Claim'}
            </motion.button>
          )}
        </div>
        {/* 7-day streak tracker */}
        <div className="flex gap-1 mt-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full ${i < filled ? dotActive : dotIdle}`} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}