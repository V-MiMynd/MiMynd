import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { base44 } from '@/api/base44Client';
import WinEmoji from '@/components/WinEmoji';

const WINS = [
  { id: 'slept_early', label: 'Slept before midnight', emoji: '🌙' },
  { id: 'took_break', label: 'Took a real break', emoji: '☕' },
  { id: 'drank_water', label: 'Drank enough water', emoji: '💧' },
  { id: 'asked_help', label: 'Asked for help', emoji: '🙋' },
  { id: 'no_screens', label: 'Phone-free before bed', emoji: '📵' },
  { id: 'went_outside', label: 'Got some fresh air', emoji: '🌿' },
  { id: 'ate_properly', label: 'Ate a proper meal', emoji: '🥗' },
  { id: 'deep_breath', label: 'Took a deep breath', emoji: '🌬️' },
  { id: 'said_no', label: 'Said no to something', emoji: '✋' },
  { id: 'journaled', label: 'Wrote how I felt', emoji: '📓' },
  { id: 'moved_body', label: 'Moved my body', emoji: '🏃' },
  { id: 'talked_someone', label: 'Talked to someone', emoji: '💬' },
  { id: 'finished_task', label: 'Finished a task', emoji: '✅' },
  { id: 'took_meds', label: 'Took my meds / vitamins', emoji: '💊' },
  { id: 'showed_up', label: 'Showed up even when hard', emoji: '💪' },
  { id: 'did_homework', label: 'Did some homework', emoji: '📚' },
  { id: 'texted_back', label: 'Texted someone back', emoji: '📱' },
  { id: 'cleaned_space', label: 'Tidied my space', emoji: '🧹' },
  { id: 'laughed', label: 'Laughed today', emoji: '😄' },
  { id: 'set_boundary', label: 'Set a healthy boundary', emoji: '🛑' },
];

const TODAY = new Date().toISOString().split('T')[0];
const STORAGE_KEY = `tiny_wins_${TODAY}`;

export default function TinyWins() {
  const [checked, setChecked] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
  });
  const [celebrate, setCelebrate] = useState(null);
  const [leafToast, setLeafToast] = useState(null);
  const rewardedRef = useRef(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY + '_rewarded') || 'null'); } catch { return null; }
  });
  const [rewarded, setRewarded] = useState(rewardedRef.current);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
  }, [checked]);

  const grantLeaves = async (leaves, milestone) => {
    const user = await base44.auth.me();
    const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
    if (profiles[0]) {
      await base44.entities.UserProfile.update(profiles[0].id, { leaves: (profiles[0].leaves || 0) + leaves });
    }
    setLeafToast(<><span>+{leaves}</span> <WinEmoji emoji="🍃" size={14} className="inline-block align-middle" /> for {milestone}!</>);
    setTimeout(() => setLeafToast(null), 3000);
  };

  const toggle = (id) => {
    setChecked(prev => {
      const isRemoving = prev.includes(id);
      const next = isRemoving ? prev.filter(x => x !== id) : [...prev, id];

      if (!isRemoving) {
        setCelebrate(id);
        setTimeout(() => setCelebrate(null), 1000);

        // Check reward thresholds — only grant once per threshold per day
        const currentRewarded = JSON.parse(localStorage.getItem(STORAGE_KEY + '_rewarded') || 'null');
        const newCount = next.length;
        let newThreshold = currentRewarded;

        if (newCount >= WINS.length && currentRewarded !== 'all') {
          newThreshold = 'all';
          grantLeaves(50, 'all wins!');
        } else if (newCount >= 5 && currentRewarded !== 'all' && currentRewarded !== '5') {
          newThreshold = '5';
          grantLeaves(30, '5+ wins');
        } else if (newCount >= 3 && !currentRewarded) {
          newThreshold = '3';
          grantLeaves(20, '3+ wins');
        }

        if (newThreshold !== currentRewarded) {
          localStorage.setItem(STORAGE_KEY + '_rewarded', JSON.stringify(newThreshold));
          setRewarded(newThreshold);
        }
      }

      return next;
    });
  };

  const count = checked.length;

  return (
    <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-slate-700 inline-flex items-center gap-1">
            <WinEmoji emoji="🌱" size={16} className="inline-block align-middle" /> Tiny Wins Today
          </CardTitle>
          {count > 0 && (
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
              {count} win{count > 1 ? 's' : ''}!
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400">Small healthy moments — tap what you did today</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          {WINS.map(win => {
            const isChecked = checked.includes(win.id);
            const isCelebrating = celebrate === win.id;
            return (
              <motion.button
                key={win.id}
                type="button"
                onClick={() => toggle(win.id)}
                whileTap={{ scale: 0.95 }}
                className={`relative flex items-center gap-2 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-all border ${
                  isChecked
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-slate-200'
                }`}
              >
                <AnimatePresence>
                  {isCelebrating && (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0, y: 0 }}
                      animate={{ scale: 1.5, opacity: 1, y: -20 }}
                      exit={{ opacity: 0 }}
                      className="absolute -top-2 left-1/2 -translate-x-1/2 pointer-events-none text-base z-10"
                    >
                      <WinEmoji emoji="✨" size={16} className="inline-block align-middle" />
                    </motion.span>
                  )}
                </AnimatePresence>
                <WinEmoji emoji={win.emoji} size={16} className="inline-block align-middle flex-shrink-0" />
                <span className="leading-tight">{win.label}</span>
                {isChecked && (
                  <span className="ml-auto text-emerald-500 text-base">✓</span>
                )}
              </motion.button>
            );
          })}
        </div>
        <AnimatePresence>
          {leafToast && (
            <motion.div
              key="leaf-toast"
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-3 bg-emerald-500 text-white rounded-xl p-3 text-xs font-bold text-center"
            >
              {leafToast}
            </motion.div>
          )}
        </AnimatePresence>
        {!leafToast && count >= 5 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 bg-emerald-50 rounded-xl p-3 text-xs text-emerald-700 text-center"
          >
            <span className="inline-flex items-center gap-1"><WinEmoji emoji="🎉" size={12} className="inline-block align-middle" /> {count} tiny wins! These small choices add up more than you think.</span>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}