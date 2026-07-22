import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Zap } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';

// Maps stressor tags → most relevant coping tool IDs from CopingMechanisms
const STRESSOR_TOOL_MAP = {
  exams: [
    { id: '4-7-8-breathing', emoji: '🌬️', name: '4-7-8 Breathing', why: 'Reduces exam anxiety in under 2 minutes' },
    { id: 'worst-best-likely', emoji: '🧠', name: 'Worst-Best-Most Likely', why: 'Reality-check catastrophic exam thoughts' },
    { id: 'pomodoro', emoji: '⏱️', name: 'Pomodoro Breaks', why: 'Protect your brain during long study sessions' },
  ],
  homework: [
    { id: 'pomodoro', emoji: '⏱️', name: 'Pomodoro Breaks', why: 'Break homework into manageable chunks' },
    { id: 'worry-time', emoji: '📋', name: 'Scheduled Worry Time', why: 'Stop homework anxiety from spiralling' },
    { id: 'box-breathing', emoji: '📦', name: 'Box Breathing', why: 'Quick reset between tough assignments' },
  ],
  social_pressure: [
    { id: 'self-compassion-break', emoji: '💗', name: 'Self-Compassion Break', why: 'Ease the weight of social expectations' },
    { id: 'name-it-tame-it', emoji: '🏷️', name: 'Name It to Tame It', why: 'Label and defuse social anxiety' },
    { id: 'digital-detox', emoji: '📵', name: 'Tech Detox Break', why: 'Step back from social comparison' },
  ],
  friendship_conflict: [
    { id: 'conflict-resolution', emoji: '🤝', name: 'Repair a Relationship', why: 'Address tension before it builds' },
    { id: 'journaling', emoji: '📓', name: 'Journaling', why: 'Process hurt feelings on paper first' },
    { id: 'self-compassion-break', emoji: '💗', name: 'Self-Compassion Break', why: 'Be kind to yourself during conflict' },
  ],
  family: [
    { id: 'safe-place-imagery', emoji: '🏡', name: 'Safe Place Visualization', why: 'Create mental space when home is stressful' },
    { id: 'progressive-relaxation', emoji: '💆', name: 'Progressive Muscle Relaxation', why: 'Release physical tension from family stress' },
    { id: 'journaling', emoji: '📓', name: 'Journaling', why: 'Process complex family emotions privately' },
  ],
  future_anxiety: [
    { id: 'worst-best-likely', emoji: '🧠', name: 'Worst-Best-Most Likely', why: 'Ground future worries in reality' },
    { id: 'strengths-reflection', emoji: '✨', name: 'Strengths Reflection', why: 'Reconnect with your capability for the future' },
    { id: 'worry-time', emoji: '📋', name: 'Scheduled Worry Time', why: 'Contain future anxiety to a specific window' },
  ],
  self_image: [
    { id: 'self-compassion-break', emoji: '💗', name: 'Self-Compassion Break', why: 'Treat yourself like your best friend would' },
    { id: 'positive-affirmations', emoji: '🌟', name: 'Positive Affirmations', why: 'Rewire negative self-talk intentionally' },
    { id: 'strengths-reflection', emoji: '✨', name: 'Strengths Reflection', why: 'Remind yourself of what you do well' },
  ],
  extracurriculars: [
    { id: 'pomodoro', emoji: '⏱️', name: 'Pomodoro Breaks', why: 'Manage your energy across packed schedules' },
    { id: 'movement-boost', emoji: '🏃', name: 'Movement Medicine', why: 'Shift your state between activities' },
    { id: 'digital-detox', emoji: '📵', name: 'Tech Detox Break', why: 'Recharge your mental battery between commitments' },
  ],
};

const HIGH_STRESS_MOODS = new Set(['low', 'struggling']);

export default function StressedCopingHighlight({ moodEntries = [] }) {
  // Get the most recent mood entry
  const latest = moodEntries[0];
  if (!latest) return null;

  const isHighStress = HIGH_STRESS_MOODS.has(latest.mood);
  if (!isHighStress) return null;

  // Find stressors that were logged (stored in activities array)
  const loggedStressors = (latest.activities || []).filter(a => STRESSOR_TOOL_MAP[a]);
  if (loggedStressors.length === 0) return null;

  // Deduplicate tools across stressors, prioritise first stressor
  const seen = new Set();
  const recommendedTools = [];
  for (const stressor of loggedStressors) {
    for (const tool of STRESSOR_TOOL_MAP[stressor]) {
      if (!seen.has(tool.id) && recommendedTools.length < 3) {
        seen.add(tool.id);
        recommendedTools.push({ ...tool, stressor });
      }
    }
  }

  if (recommendedTools.length === 0) return null;

  const stressorLabel = loggedStressors.length === 1
    ? loggedStressors[0].replace(/_/g, ' ')
    : `${loggedStressors.length} stressors`;

  const stressorsParam = loggedStressors.join(',');

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <Card className="border-0 shadow-lg bg-gradient-to-br from-rose-50 to-orange-50 overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-rose-400 to-orange-400" />
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0">
              <Zap className="w-4 h-4 text-rose-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-rose-900">Exercises for your stress right now</p>
              <p className="text-xs text-rose-600">Based on your {stressorLabel} check-in</p>
            </div>
          </div>

          <div className="space-y-2">
            {recommendedTools.map((tool) => (
              <Link
                key={tool.id}
                to={`${createPageUrl('CopingMechanisms')}?tool=${tool.id}&stressors=${stressorsParam}`}
              >
                <div className="flex items-center gap-3 bg-white/80 rounded-xl px-3 py-2.5 hover:bg-white transition-colors">
                  <WinEmoji emoji={tool.emoji} size={20} className="inline-block align-middle flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{tool.name}</p>
                    <p className="text-xs text-slate-500 truncate">{tool.why}</p>
                  </div>
                  <span className="text-slate-300 text-xs flex-shrink-0">→</span>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}