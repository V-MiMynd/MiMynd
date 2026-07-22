import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus, Mail, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import WinEmoji from '@/components/WinEmoji';

const MOOD_SCORE = { great: 5, good: 4, okay: 3, low: 2, struggling: 1 };
const MOOD_LABEL = { 5: 'Great', 4: 'Good', 3: 'Okay', 2: 'Low', 1: 'Struggling' };
const MOOD_EMOJI = { 5: '😄', 4: '🙂', 3: '😐', 2: '😔', 1: '😢' };

const STRESSOR_LABELS = {
  exams: { emoji: '📝', label: 'Exams' },
  homework: { emoji: '📖', label: 'Homework' },
  social_pressure: { emoji: '👥', label: 'Social Pressure' },
  friendship_conflict: { emoji: '💔', label: 'Friend Drama' },
  family: { emoji: '🏠', label: 'Family' },
  future_anxiety: { emoji: '🎓', label: 'Future / College' },
  self_image: { emoji: '🪞', label: 'Self-Image' },
  extracurriculars: { emoji: '🏅', label: 'Extracurriculars' },
};

const ALL_STRESSOR_KEYS = Object.keys(STRESSOR_LABELS);

export default function WeeklySummary({ moodEntries = [], trackers = [], userEmail }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  // Filter last 7 days
  const recentMoods = moodEntries.filter(e => e.created_date && new Date(e.created_date) >= sevenDaysAgo);
  const recentTrackers = trackers.filter(t => t.date && new Date(t.date + 'T00:00:00') >= sevenDaysAgo);

  // Average mood from MoodEntry (has mood field as string)
  const moodScores = recentMoods
    .filter(e => MOOD_SCORE[e.mood])
    .map(e => MOOD_SCORE[e.mood]);

  // Also pull from trackers mood_score (1–10 scale → map to 1–5)
  const trackerMoodScores = recentTrackers
    .filter(t => t.mood_score)
    .map(t => Math.round((t.mood_score / 10) * 4) + 1); // 1–10 → 1–5

  const allScores = [...moodScores, ...trackerMoodScores];
  const avgScore = allScores.length > 0
    ? allScores.reduce((a, b) => a + b, 0) / allScores.length
    : null;
  const roundedAvg = avgScore ? Math.round(avgScore) : null;

  // Trend: compare first half vs second half
  const half = Math.floor(allScores.length / 2);
  const firstHalf = allScores.slice(0, half);
  const secondHalf = allScores.slice(half);
  const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
  const trendDiff = (avg(secondHalf) && avg(firstHalf)) ? avg(secondHalf) - avg(firstHalf) : null;

  // Stressors from MoodEntry activities
  const stressorCounts = {};
  recentMoods.forEach(e => {
    (e.activities || []).forEach(a => {
      if (ALL_STRESSOR_KEYS.includes(a)) {
        stressorCounts[a] = (stressorCounts[a] || 0) + 1;
      }
    });
  });

  const topStressors = Object.entries(stressorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // Don't render if not enough data
  if (recentMoods.length < 2 && recentTrackers.length < 2) return null;

  const sendEmailReport = async () => {
    if (!userEmail || sending) return;
    setSending(true);
    const stressorText = topStressors.length > 0
      ? topStressors.map(([k, c]) => `${STRESSOR_LABELS[k].emoji} ${STRESSOR_LABELS[k].label} (${c}×)`).join(', ')
      : 'None logged — great week! 🌟';
    const moodLabel = roundedAvg ? `${MOOD_EMOJI[roundedAvg]} ${MOOD_LABEL[roundedAvg]}` : 'Not enough data';
    const subject = `Your FlockMind 7-Day Summary 🌱`;
    const body = `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:520px;margin:0 auto;background:#f5f3ff;padding:24px;border-radius:16px;">
  <h1 style="font-size:22px;font-weight:900;color:#7c3aed;margin:0 0 4px;">🌿 Your 7-Day Wellness Summary</h1>
  <p style="color:#94a3b8;font-size:13px;margin:0 0 20px;">Week of ${new Date(Date.now() - 7*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric'})} – ${new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'})}</p>

  <div style="background:white;border-radius:12px;padding:16px;margin-bottom:12px;box-shadow:0 1px 4px rgba(0,0,0,.06)">
    <p style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:700;margin:0 0 8px;">Average Mood</p>
    <p style="font-size:28px;margin:0;font-weight:800;color:#1e293b;">${moodLabel}</p>
  </div>

  <div style="display:flex;gap:12px;margin-bottom:12px;">
    <div style="flex:1;background:white;border-radius:12px;padding:16px;box-shadow:0 1px 4px rgba(0,0,0,.06)">
      <p style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:700;margin:0 0 6px;">Check-ins</p>
      <p style="font-size:26px;font-weight:800;color:#7c3aed;margin:0;">${recentMoods.length + recentTrackers.length}</p>
    </div>
    <div style="flex:1;background:white;border-radius:12px;padding:16px;box-shadow:0 1px 4px rgba(0,0,0,.06)">
      <p style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:700;margin:0 0 6px;">Trend</p>
      <p style="font-size:18px;font-weight:800;color:${trendDiff > 0.3 ? '#10b981' : trendDiff < -0.3 ? '#f43f5e' : '#64748b'};margin:0;">${trendText}</p>
    </div>
  </div>

  <div style="background:white;border-radius:12px;padding:16px;margin-bottom:20px;box-shadow:0 1px 4px rgba(0,0,0,.06)">
    <p style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:700;margin:0 0 8px;">Top Stressors This Week</p>
    <p style="font-size:14px;color:#1e293b;margin:0;">${stressorText}</p>
  </div>

  <p style="font-size:12px;color:#94a3b8;text-align:center;">Sent with 💜 from FlockMind · Keep going, you're doing great!</p>
</div>`;
    try {
      await base44.integrations.Core.SendEmail({ to: userEmail, subject, body });
      setSent(true);
      setTimeout(() => setSent(false), 4000);
    } catch (_) {}
    setSending(false);
  };

  const TrendIcon = trendDiff === null ? Minus : trendDiff > 0.3 ? TrendingUp : trendDiff < -0.3 ? TrendingDown : Minus;
  const trendColor = trendDiff === null ? 'text-slate-400' : trendDiff > 0.3 ? 'text-emerald-500' : trendDiff < -0.3 ? 'text-rose-400' : 'text-slate-400';
  const trendText = trendDiff === null ? 'Not enough data' : trendDiff > 0.3 ? 'Improving' : trendDiff < -0.3 ? 'Needs care' : 'Steady';

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="border-0 shadow-md bg-white/80 backdrop-blur overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-violet-400 via-sky-400 to-emerald-400" />
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">7-Day Summary</p>
            <button
              onClick={sendEmailReport}
              disabled={sending || !userEmail}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-primary text-primary-foreground disabled:opacity-50 transition-all hover:opacity-90"
            >
              {sending ? <Loader2 className="w-3 h-3 animate-spin" /> : sent ? '✓ Sent!' : <><Mail className="w-3 h-3" /> Email report</>}
            </button>
          </div>

          <div className="flex items-center gap-4 mb-4">
            {/* Average Mood */}
            <div className="flex-1 bg-slate-50 rounded-xl p-3 text-center">
              <div className="mb-1 flex items-center justify-center">{roundedAvg ? <WinEmoji emoji={MOOD_EMOJI[roundedAvg]} size={30} className="inline-block align-middle" /> : '—'}</div>
              <p className="text-xs font-semibold text-slate-700">{roundedAvg ? MOOD_LABEL[roundedAvg] : 'No data'}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Avg mood</p>
            </div>

            {/* Check-ins */}
            <div className="flex-1 bg-slate-50 rounded-xl p-3 text-center">
              <p className="text-3xl font-bold text-slate-700 mb-1">{recentMoods.length + recentTrackers.length}</p>
              <p className="text-xs font-semibold text-slate-700">Check-ins</p>
              <p className="text-[10px] text-slate-400 mt-0.5">This week</p>
            </div>

            {/* Trend */}
            <div className="flex-1 bg-slate-50 rounded-xl p-3 text-center">
              <TrendIcon className={`w-7 h-7 mx-auto mb-1 ${trendColor}`} />
              <p className={`text-xs font-semibold ${trendColor}`}>{trendText}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Trend</p>
            </div>
          </div>

          {/* Top Stressors */}
          {topStressors.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-2">Most common stressors this week</p>
              <div className="flex flex-wrap gap-2">
                {topStressors.map(([key, count]) => (
                  <span key={key} className="flex items-center gap-1 bg-rose-50 text-rose-700 text-xs font-medium px-2.5 py-1 rounded-full">
                   <WinEmoji emoji={STRESSOR_LABELS[key].emoji} size={12} className="inline-block align-middle" /> {STRESSOR_LABELS[key].label}
                   <span className="bg-rose-200 text-rose-800 rounded-full px-1.5 py-0.5 text-[10px] font-bold">{count}×</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {topStressors.length === 0 && (
            <p className="text-xs text-slate-400 text-center inline-flex items-center gap-1">No stressors logged — keep it up! <WinEmoji emoji="🌟" size={12} className="inline-block align-middle" /></p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}