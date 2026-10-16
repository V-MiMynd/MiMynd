import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Flame, TrendingDown, TrendingUp, LogOut,
  Trophy, Trash2, Moon, Sun
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import { triggerBadge } from '@/components/BadgeUnlockToast';
import confetti from 'canvas-confetti';
import { THEMES } from '@/pages/LeafShop';
import { startingBalances } from '@/lib/biomeCurrency';
import UsernameEditor from '@/components/UsernameEditor';
import ProgressOverTime from '@/components/ProgressOverTime';
import BadgesSection from '@/components/BadgesSection';
import WellnessReminders from '@/components/WellnessReminders';
import { BiomeAvatar, CurrencyIcon, getBiome, getBiomeBalance, getAvatarEmoji, ICON_EMOJI } from '@/lib/biomeCurrency';
import PrivacySecurity from '@/components/PrivacySecurity';
import EmergencyContactsCard from '@/components/EmergencyContactsCard';
import WinEmoji from '@/components/WinEmoji';
import { isYoungerProfile } from '@/lib/age';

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
  // New badges
  'research_pioneer': { name: 'Research Pioneer', icon: '🔬', description: 'Enabled Research Mode', requirement: 'research_mode' },
  'data_exporter': { name: 'Data Exporter', icon: '📤', description: 'Exported your wellness data', requirement: 'export_data' },
  'streak_100': { name: 'Centurion', icon: '💫', description: '100-day streak', requirement: 'streak', count: 100 },
  'tapper': { name: 'Tapper', icon: '✋', description: 'EFT Tapping 3 times', requirement: 'tool_specific', toolId: 'eft-tapping', count: 3 },
  'body_scanner': { name: 'Body Scanner', icon: '🔍', description: 'Body scan meditation 5 times', requirement: 'tool_specific', toolId: 'body-scan', count: 5 },
  'pomodoro_pro': { name: 'Pomodoro Pro', icon: '🍅', description: 'Pomodoro technique 5 times', requirement: 'tool_specific', toolId: 'pomodoro', count: 5 },
  'creative_soul': { name: 'Creative Soul', icon: '🎨', description: 'Creative expression 5 times', requirement: 'tool_specific', toolId: 'creative-expression', count: 5 },
  'worry_warrior': { name: 'Worry Warrior', icon: '⚔️', description: 'Worry time 5 times', requirement: 'tool_specific', toolId: 'worry-time', count: 5 },
  'walking_wise': { name: 'Walking Wise', icon: '🚶', description: 'Walking meditation 3 times', requirement: 'tool_specific', toolId: 'walking-meditation', count: 3 },
  'resilient_soul': { name: 'Resilient Soul', icon: '🌻', description: 'Completed 200 activities', requirement: 'total_activities', count: 200 },
  'tracker_200': { name: 'Consistent Tracker', icon: '📈', description: '200 daily trackers', requirement: 'daily_tracker', count: 200 },
  'journal_50': { name: 'Journal Devotee', icon: '📒', description: '50 journal entries', requirement: 'journal', count: 50 },
  'cold_plunger': { name: 'Cold Plunger', icon: '🧊', description: 'Cold shower protocol 5 times', requirement: 'tool_specific', toolId: 'cold-shower', count: 5 },
  'power_poser': { name: 'Power Poser', icon: '💥', description: 'Power posing 5 times', requirement: 'tool_specific', toolId: 'power-posing', count: 5 },
  'strengths_finder': { name: 'Strengths Finder', icon: '🌟', description: 'Strengths reflection 5 times', requirement: 'tool_specific', toolId: 'strengths-reflection', count: 5 },
};

function getUserType(trackers) {
  if (trackers.length < 5) return null;
  const recent = trackers.slice(0, 7);
  const avgPressure = recent.reduce((s, t) => s + (t.pressure_score || 5), 0) / recent.length;
  const avgMood = recent.reduce((s, t) => s + (t.mood_score || 5), 0) / recent.length;
  const sleepArr = recent.filter(t => t.sleep_hours > 0);
  const avgSleep = sleepArr.length > 0 ? sleepArr.reduce((s, t) => s + t.sleep_hours, 0) / sleepArr.length : 7;
  const studyArr = recent.filter(t => t.study_hours > 0);
  const avgStudy = studyArr.length > 0 ? studyArr.reduce((s, t) => s + t.study_hours, 0) / studyArr.length : 0;

  if (avgPressure > 7 && avgMood < 4) return { type: 'Overwhelmed', emoji: '🌊', tip: 'Focus on quick-relief coping tools and rest.' };
  if (avgPressure > 6 && avgStudy > 5) return { type: 'High Achiever', emoji: '🚀', tip: 'Balance hard work with active recovery.' };
  if (avgMood < 4 && avgSleep < 6.5) return { type: 'Depleted', emoji: '🌧️', tip: 'Prioritize sleep and gentle self-care.' };
  if (avgPressure < 4 && avgMood > 6) return { type: 'Balanced', emoji: '☀️', tip: 'Keep up your wellness routines!' };
  if (avgMood >= 4 && avgMood <= 6) return { type: 'Steady Climber', emoji: '⛰️', tip: 'Consistent small steps are building resilience.' };
  return { type: 'Finding Balance', emoji: '🌱', tip: 'Building healthy habits one day at a time.' };
}

function exportHtmlChart(trackers) {
  const calcBurnout = (t) => Math.max(0, ((t.pressure_score || 5) * 2 - (t.mood_score || 5)) / 2);
  const last30 = [...trackers].sort((a,b) => new Date(a.date)-new Date(b.date)).slice(-30);

  const rows = last30.map(t => {
    const burnout = calcBurnout(t);
    const moodPct = ((t.mood_score || 5) / 10 * 100).toFixed(0);
    const pressPct = ((t.pressure_score || 5) / 10 * 100).toFixed(0);
    const burnPct = (Math.min(burnout, 10) / 10 * 100).toFixed(0);
    const date = t.date ? new Date(t.date + 'T12:00:00').toLocaleDateString('en-US', {month:'short', day:'numeric'}) : '?';
    return `
      <tr>
        <td style="padding:6px 8px;font-size:12px;color:#64748b;white-space:nowrap">${date}</td>
        <td style="padding:6px 8px">
          <div style="background:#e0f2fe;border-radius:6px;height:16px;width:120px">
            <div style="background:#38bdf8;border-radius:6px;height:16px;width:${moodPct}%"></div>
          </div>
          <span style="font-size:11px;color:#0ea5e9">${t.mood_score || '?'}/10</span>
        </td>
        <td style="padding:6px 8px">
          <div style="background:#ede9fe;border-radius:6px;height:16px;width:120px">
            <div style="background:#8b5cf6;border-radius:6px;height:16px;width:${pressPct}%"></div>
          </div>
          <span style="font-size:11px;color:#7c3aed">${t.pressure_score || '?'}/10</span>
        </td>
        <td style="padding:6px 8px">
          <div style="background:#fce7f3;border-radius:6px;height:16px;width:120px">
            <div style="background:${burnout >= 7 ? '#ef4444' : burnout >= 4 ? '#f59e0b' : '#22c55e'};border-radius:6px;height:16px;width:${burnPct}%"></div>
          </div>
          <span style="font-size:11px;color:${burnout >= 7 ? '#ef4444' : burnout >= 4 ? '#f59e0b' : '#22c55e'}">${burnout.toFixed(1)}/10</span>
        </td>
        <td style="padding:6px 8px;font-size:12px;color:#64748b">${t.sleep_hours ? t.sleep_hours + 'h' : '-'}</td>
      </tr>`;
  }).join('');

  const avgMood = last30.length ? (last30.reduce((s,t)=>s+(t.mood_score||5),0)/last30.length).toFixed(1) : '-';
  const avgSleep = last30.length ? (last30.reduce((s,t)=>s+(t.sleep_hours||0),0)/last30.length).toFixed(1) : '-';
  const avgBurnout = last30.length ? (last30.reduce((s,t)=>s+calcBurnout(t),0)/last30.length).toFixed(1) : '-';

  const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8">
<title>My Wellness Report — MiMynd</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
  .header { background: linear-gradient(135deg, #6366f1, #38bdf8); color: white; padding: 28px 32px; border-radius: 16px; margin-bottom: 24px; }
  .header h1 { margin: 0 0 4px; font-size: 26px; } .header p { margin: 0; opacity: .85; font-size: 14px; }
  .stats { display: flex; gap: 16px; margin-bottom: 24px; }
  .stat { background: white; border-radius: 12px; padding: 16px 20px; flex: 1; box-shadow: 0 1px 4px rgba(0,0,0,.06); }
  .stat .val { font-size: 28px; font-weight: 700; } .stat .lbl { font-size: 12px; color: #64748b; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,.06); }
  th { background: #f1f5f9; padding: 10px 8px; font-size: 12px; color: #64748b; text-align: left; font-weight: 600; }
  tr:nth-child(even) { background: #f8fafc; }
  .footer { text-align: center; color: #94a3b8; font-size: 12px; margin-top: 28px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
</style></head><body>
<div class="header"><h1>🐦 My Wellness Report</h1><p>Generated ${new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})} · Last ${last30.length} entries</p></div>
<div class="stats">
  <div class="stat"><div class="val" style="color:#38bdf8">${avgMood}/10</div><div class="lbl">Avg Mood</div></div>
  <div class="stat"><div class="val" style="color:#a78bfa">${avgBurnout}/10</div><div class="lbl">Avg Burnout</div></div>
  <div class="stat"><div class="val" style="color:#34d399">${avgSleep}h</div><div class="lbl">Avg Sleep</div></div>
  <div class="stat"><div class="val" style="color:#f472b6">${last30.length}</div><div class="lbl">Total Entries</div></div>
</div>
<table><thead><tr>
  <th>Date</th><th>Mood 🌤️</th><th>Pressure 💜</th><th>Burnout Risk ⚡</th><th>Sleep 😴</th>
</tr></thead><tbody>${rows}</tbody></table>
<div class="footer">Exported from MiMynd — your wellness companion 💙</div>
</body></html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'my_wellness_report.html';
  a.click();
  URL.revokeObjectURL(url);
}

const TAG_COLORS = ['#7c3aed', '#2563eb', '#16a34a', '#db2777', '#0891b2', '#d97706'];

function exportJournalsAsHtml(journals) {
  const entriesHtml = journals.map((j) => {
    const tagColors = (j.tags || []).map((tag, i) => `<span style="color:${TAG_COLORS[i % TAG_COLORS.length]};font-size:14px;font-weight:600;margin-right:14px;">${tag}</span>`).join('');
    const date = j.created_date ? new Date(j.created_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
    const content = (j.content || '').replace(/<[^>]+>/g, ' ').trim();
    return `
      <div style="background:#ffffff;padding:52px 56px;margin-bottom:0;page-break-after:always;min-height:100vh;box-sizing:border-box;">
        <h1 style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:48px;font-weight:800;color:#1d3fbd;margin:0 0 6px 0;line-height:1.1;">${j.title || 'Untitled'}</h1>
        ${date ? `<p style="font-size:13px;color:#94a3b8;margin:0 0 12px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">${date}</p>` : ''}
        ${tagColors ? `<div style="margin-bottom:24px;">${tagColors}</div>` : '<div style="margin-bottom:24px;"></div>'}
        <p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:18px;color:#0f172a;line-height:1.75;margin:0;white-space:pre-wrap;">${content}</p>
      </div>`;
  }).join('');

  const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>My Journal — MiMynd</title>
<style>@media print { body { margin: 0; } }</style>
</head>
<body style="background:#ffffff;margin:0;padding:0;">${entriesHtml}</body></html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'my_journal.html';
  a.click();
  URL.revokeObjectURL(url);
}

export default function Profile() {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem('mimynd-dark-mode');
    if (stored !== null) return stored === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const toggleDarkMode = (val) => {
    setIsDark(val);
    localStorage.setItem('mimynd-dark-mode', String(val));
    window.dispatchEvent(new Event('mimynd-dark-mode-change'));
  };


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
        username: `USER_${String(Math.floor(Math.random() * 90000) + 10000)}`,
        points: 0,
        balances: startingBalances(),
        current_streak: 0,
        longest_streak: 0,
        badges: ['first_flight'],
        profile_pic_level: 1,
        research_mode: false,
        notification_consent: true,
        user_email: user.email,
        // Default to the browser's current UTC offset so the user's first
        // reminder lands at a sensible local hour even before they pick a
        // timezone in Wellness Reminders.
        user_timezone_offset: -new Date().getTimezoneOffset() / 60,
      });
      return newProfile;
    },
    enabled: !!user
  });

  const { data: dailyTrackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.filter({ created_by: user?.email }, '-date', 100),
    enabled: !!user
  });

  const { data: journals = [] } = useQuery({
    queryKey: ['journals'],
    queryFn: () => base44.entities.JournalEntry.filter({ created_by: user.email }, '-created_date', 200),
    enabled: !!user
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

  const { data: emergencyContacts = [] } = useQuery({
    queryKey: ['emergencyContacts'],
    queryFn: () => base44.entities.EmergencyContact.filter({ created_by: user?.email }, 'sort_order', 5),
    enabled: !!user
  });

  const updateProfile = useMutation({
    mutationFn: (data) => base44.entities.UserProfile.update(userProfile.id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userProfile'] })
  });

  // Ensure the profile carries the user's email so the scheduled reminder
  // workflows (which read user_email to deliver, and match created_by against
  // it for check-in detection) can actually work — even for users who never
  // opened the Wellness Reminders settings card to hit Save.
  useEffect(() => {
    if (!userProfile || !user?.email) return;
    if (userProfile.user_email === user.email) return;
    updateProfile.mutate({ user_email: user.email });
  }, [userProfile, user?.email]);



  // Auto-award badges
  React.useEffect(() => {
    if (!userProfile || !activityLogs || !user) return;
    const earnedBadges = [...(userProfile.badges || [])];
    let changed = false;

    Object.entries(BADGES).forEach(([badgeId, badge]) => {
      if (earnedBadges.includes(badgeId)) return;
      let shouldAward = false;

      switch (badge.requirement) {
        case 'auto': shouldAward = true; break;
        case 'points': shouldAward = false; break; // XP points removed
        case 'streak': shouldAward = userProfile.current_streak >= badge.count; break;
        case 'study_read': shouldAward = activityLogs.filter(l => l.activity_type === 'study_read').length >= badge.count; break;
        case 'journal': shouldAward = activityLogs.filter(l => l.activity_type === 'journal').length >= badge.count; break;
        case 'coping_tool': shouldAward = activityLogs.filter(l => l.activity_type === 'coping_tool').length >= badge.count; break;
        case 'daily_tracker': shouldAward = activityLogs.filter(l => l.activity_type === 'daily_tracker').length >= badge.count; break;
        case 'tool_specific': shouldAward = toolRatings.filter(r => r.tool_id === badge.toolId).length >= badge.count; break;
        case 'total_activities': shouldAward = activityLogs.length >= badge.count; break;
        case 'research_mode': shouldAward = userProfile.research_mode === true; break;
        case 'account_age':
          const days = Math.floor((Date.now() - new Date(user.created_date).getTime()) / (1000 * 60 * 60 * 24));
          shouldAward = days >= badge.count;
          break;
      }

      if (shouldAward) {
        earnedBadges.push(badgeId);
        changed = true;
        triggerBadge(badge);
      }
    });

    if (changed) updateProfile.mutate({ badges: earnedBadges });
  }, [userProfile, activityLogs, toolRatings, user]);

  // Backfill a biome badge for every biome the user already owns (bought earlier),
  // and celebrate each newly-granted badge with LOTSA confetti.
  React.useEffect(() => {
    if (!userProfile) return;
    const owned = userProfile.unlocked_badges || [];
    const themes = userProfile.unlocked_themes || ['default'];
    const toAdd = [];
    themes.forEach((t) => {
      if (t === 'default') return; // free starter biome — silent, no confetti
      const badgeId = `biome_${t}`;
      if (owned.includes(badgeId)) return;
      toAdd.push(badgeId);
    });
    // Strip the default biome badge if it was ever seeded — everyone starts with Calm Sky, so it's meaningless.
    const cleaned = owned.filter((b) => b !== 'biome_default');
    const doCleanup = cleaned.length !== owned.length;
    if (toAdd.length === 0 && !doCleanup) return;
    const colors = ['#fbbf24', '#34d399', '#a78bfa', '#f472b6', '#60a5fa', '#f87171', '#fb923c'];
    toAdd.forEach((_, i) => {
      setTimeout(() => {
        confetti({ particleCount: 220, spread: 120, startVelocity: 55, origin: { y: 0.5 }, colors });
        confetti({ particleCount: 120, angle: 60, spread: 80, origin: { x: 0, y: 0.7 }, colors });
        confetti({ particleCount: 120, angle: 120, spread: 80, origin: { x: 1, y: 0.7 }, colors });
      }, i * 550);
    });
    updateProfile.mutate({ unlocked_badges: [...cleaned, ...toAdd] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile]);

  const calculateBurnoutTrend = () => {
    if (dailyTrackers.length < 3) return null;
    const recent = dailyTrackers.slice(0, 3);
    const older = dailyTrackers.slice(3, 6);
    if (older.length === 0) return null;
    const calc = (t) => ((t.pressure_score * 2 - t.mood_score) / 2);
    const recentAvg = recent.reduce((s, t) => s + calc(t), 0) / recent.length;
    const olderAvg = older.reduce((s, t) => s + calc(t), 0) / older.length;
    const change = recentAvg - olderAvg;
    if (change < -1) return { direction: 'improving', text: 'Getting Better', icon: TrendingDown, color: 'text-green-600' };
    if (change > 1) return { direction: 'worsening', text: 'Needs Attention', icon: TrendingUp, color: 'text-red-600' };
    return { direction: 'stable', text: 'Stable', icon: TrendingUp, color: 'text-slate-600' };
  };

  const burnoutTrend = calculateBurnoutTrend();
  const userType = getUserType(dailyTrackers);

  if (!user || !userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-sage-50/30 to-purple-50/20 flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
          <p className="text-slate-500 mt-1">Your journey at a glance</p>
        </motion.div>

        {/* Profile Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
          <Card className="border-0 shadow-xl bg-primary">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-24 h-24 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
                    <WinEmoji emoji={getAvatarEmoji(userProfile.active_avatar)} size={64} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <UsernameEditor
                      username={userProfile.username}
                      onSave={(newName) => updateProfile.mutate({ username: newName })}
                    />
  
                  </div>
                  <p className="text-primary-foreground/70 text-xs mt-2 flex items-center gap-1"><WinEmoji emoji="🔥" size={12} className="inline-block align-middle" /> {userProfile.current_streak}-day streak · Best: {userProfile.longest_streak}</p>
                  <div className="mt-2 inline-flex items-center gap-1.5 bg-white/25 backdrop-blur rounded-full px-3 py-1.5">
                    <WinEmoji emoji={ICON_EMOJI[getBiome(userProfile.active_theme || 'default').icon] || '✨'} size={14} />
                    <span className="text-primary-foreground font-bold text-xs">{getBiome(userProfile.active_theme || 'default').biomeName} Biome</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Streak Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-4">
          <Card className="border-0 shadow-md bg-secondary">
            <CardContent className="p-4 flex items-center gap-4">
              <Flame className="w-8 h-8 text-secondary-foreground" />
              <div>
                <p className="text-3xl font-bold text-secondary-foreground">{userProfile.current_streak}</p>
                <p className="text-xs text-secondary-foreground/80">Day Streak · Best: {userProfile.longest_streak}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Leaves balance — small, low-key */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.27 }} className="mb-4">
          <Link to="/LeafShop">
            <Card className="border-0 shadow-sm bg-white/70 cursor-pointer hover:shadow-md transition-all">
              <CardContent className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CurrencyIcon profile={userProfile} className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-xs text-slate-500">{getBiome(userProfile.active_theme).currency} balance</p>
                    <p className="font-semibold text-slate-700">{getBiomeBalance(userProfile)} {getBiome(userProfile.active_theme).currency.toLowerCase()}s</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 underline underline-offset-2">Visit shop →</p>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        {/* User Type */}
        {userType && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.27 }} className="mb-6">
            <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <WinEmoji emoji={userType.emoji} size={28} className="inline-block align-middle" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Your Wellness Profile</p>
                    <p className="font-bold text-slate-800">{userType.type}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{userType.tip}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Burnout Trend */}
        {burnoutTrend && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-6">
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

        {/* Progress Over Time */}
        {dailyTrackers.length >= 3 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }} className="mb-6">
            <ProgressOverTime trackers={dailyTrackers} />
          </motion.div>
        )}

        {/* Badges */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mb-6">
          <BadgesSection earnedBadges={userProfile.badges || []} />
        </motion.div>

        {/* Achievements */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }} className="mb-6">
          <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-5 h-5 text-primary" />
                <h2 className="font-black text-foreground text-base">Achievements</h2>
                <span className="ml-auto text-xs text-muted-foreground font-semibold">
                  {(userProfile.unlocked_badges || []).length + (userProfile.unlocked_avatars || ['🌱']).length - 1} unlocked
                </span>
              </div>

              {/* Avatars */}
              {(userProfile.unlocked_avatars || ['🌱']).length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Avatars</p>
                  <div className="grid grid-cols-5 gap-2">
                    {(userProfile.unlocked_avatars || ['🌱']).map((avatar, i) => (
                      <div key={i} className={`flex flex-col items-center justify-center rounded-2xl p-2 border-2 transition-all ${
                        userProfile.active_avatar === avatar
                          ? 'border-primary bg-primary/10'
                          : 'border-border bg-muted/40'
                      }`}>
                        <BiomeAvatar name={avatar} className="w-6 h-6 text-foreground" />
                        {userProfile.active_avatar === avatar && (
                          <span className="text-[9px] font-bold text-primary mt-0.5">Active</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Unlocked badges from Leaf Shop */}
              {(userProfile.unlocked_badges || []).length > 0 && (
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Special Badges</p>
                  <div className="grid grid-cols-4 gap-2">
                    {(userProfile.unlocked_badges || []).filter((k) => k !== 'biome_default').map((badgeKey, i) => {
                      const badge = (() => {
                        if (badgeKey.startsWith('biome_')) {
                          const theme = THEMES.find((t) => t.key === badgeKey.slice(6));
                          if (theme) return { label: `${theme.name} Biome`, emoji: theme.emoji };
                        }
                        const named = {
                          winter_warrior: { label: 'Winter Warrior', emoji: '⛄' },
                          fall_explorer: { label: 'Fall Explorer', emoji: '🍂' },
                          break_champion: { label: 'Break Champ', emoji: '🏖️' },
                          spring_bloomer: { label: 'Spring Bloomer', emoji: '🌸' },
                        };
                        return named[badgeKey] || { label: badgeKey.replace(/_/g, ' '), emoji: '🏅' };
                      })();
                      return (
                        <div key={i} className="flex flex-col items-center justify-center rounded-2xl p-2 border-2 border-primary/30 bg-primary/5 text-center">
                          <WinEmoji emoji={badge.emoji} size={28} />
                          <span className="text-[9px] font-bold text-primary mt-1 leading-tight">{badge.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {(userProfile.unlocked_badges || []).length === 0 && (userProfile.unlocked_avatars || ['🌱']).length <= 1 && (
                <p className="text-xs text-muted-foreground text-center py-3 flex items-center justify-center gap-1">Complete challenges and visit the Leaf Shop to unlock avatars and badges! <WinEmoji emoji="🏆" size={14} className="inline-block align-middle" /></p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Notification / Reminders */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.37 }} className="mb-6">
          <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
            <CardContent className="p-5">
              <WellnessReminders
                userProfile={userProfile}
                userEmail={user?.email}
                onSave={(updates) => updateProfile.mutateAsync(updates)}
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* Emergency Contacts */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-6">
          <EmergencyContactsCard contacts={emergencyContacts} />
        </motion.div>

        {/* Privacy & Security */}
        <PrivacySecurity user={user} />

        {/* Feedback & Impact — left out of the younger path, which is deliberately smaller */}
        {!isYoungerProfile(userProfile) && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.41 }} className="mb-6 mt-6">
            <Link to="/FeedbackImpact">
              <Card className="border-0 shadow-sm bg-white/70 cursor-pointer hover:shadow-md transition-all">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <WinEmoji emoji="💌" size={22} />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">Feedback &amp; Impact</p>
                    <p className="text-xs text-muted-foreground">
                      {userProfile?.feedback_count
                        ? `You have shared feedback ${userProfile.feedback_count} time${userProfile.feedback_count === 1 ? '' : 's'}. Share how it is going now.`
                        : 'Tell us what is helping and what is not. Every question is optional.'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        )}


        {/* Appearance */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42 }} className="mb-6">
          <Card className="border-0 shadow-md bg-card">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {isDark ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-primary" />}
                  <div>
                    <p className="font-semibold text-foreground text-sm">Appearance</p>
                    <p className="text-xs text-muted-foreground">{isDark ? 'Dark mode on' : 'Light mode on'}</p>
                  </div>
                </div>
                <Switch checked={isDark} onCheckedChange={toggleDarkMode} />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Logout */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="space-y-3">
          <Button onClick={() => base44.auth.logout()} variant="outline" className="w-full">
            <LogOut className="w-4 h-4 mr-2" />Log Out
          </Button>
          <Button
            variant="outline"
            className="w-full border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="w-4 h-4 mr-2" />Delete Account
          </Button>
        </motion.div>
      </div>

      {/* Delete Account Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowDeleteDialog(false)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Delete Account</h3>
            <p className="text-sm text-slate-500 mb-4">This will permanently delete all your data including mood entries, journals, and progress. This cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
              <Button
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                onClick={async () => {
                  setShowDeleteDialog(false);
                  // Delete all personal data server-side (scoped to this user
                  // by email, so it can never touch another user's records),
                  // then log out.
                  try {
                    await base44.functions.invoke('deleteAccount');
                  } catch (_) {}
                  base44.auth.logout();
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}