import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Target, Trash2, ChevronUp, ChevronDown, X, Trophy } from 'lucide-react';
import { format, startOfWeek } from 'date-fns';
import WinEmoji from '@/components/WinEmoji';

const CATEGORIES = [
  { value: 'mood', emoji: '😊', label: 'Mood', color: '#3b82f6' },
  { value: 'sleep', emoji: '😴', label: 'Sleep', color: '#6366f1' },
  { value: 'exercise', emoji: '🏃', label: 'Exercise', color: '#10b981' },
  { value: 'journal', emoji: '📓', label: 'Journal', color: '#f59e0b' },
  { value: 'coping', emoji: '🧘', label: 'Coping', color: '#8b5cf6' },
  { value: 'social', emoji: '💬', label: 'Social', color: '#ec4899' },
  { value: 'custom', emoji: '⭐', label: 'Custom', color: '#64748b' },
];

function getWeekStart() {
  return format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
}

export default function WeeklyGoals() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', target: 5, unit: 'times', category: 'custom', color: '#6366f1' });
  const queryClient = useQueryClient();
  const weekStart = getWeekStart();

  const { data: goals = [] } = useQuery({
    queryKey: ['weeklyGoals', weekStart],
    queryFn: () => base44.entities.WeeklyGoal.filter({ week_start: weekStart }),
  });

  const nearingGoals = goals.filter(g => g.progress >= g.target * 0.75 && g.progress < g.target);
  const completedGoals = goals.filter(g => g.progress >= g.target);

  const handleCreate = async () => {
    if (!form.title.trim()) return;
    await base44.entities.WeeklyGoal.create({ ...form, week_start: weekStart, progress: 0, notified: false });
    queryClient.invalidateQueries({ queryKey: ['weeklyGoals'] });
    setShowForm(false);
    setForm({ title: '', target: 5, unit: 'times', category: 'custom', color: '#6366f1' });
  };

  const updateProgress = async (goal, delta) => {
    const newProgress = Math.max(0, Math.min(goal.target, (goal.progress || 0) + delta));
    await base44.entities.WeeklyGoal.update(goal.id, { progress: newProgress });
    queryClient.invalidateQueries({ queryKey: ['weeklyGoals'] });
  };

  const deleteGoal = async (id) => {
    await base44.entities.WeeklyGoal.delete(id);
    queryClient.invalidateQueries({ queryKey: ['weeklyGoals'] });
  };

  const catMeta = (cat) => CATEGORIES.find(c => c.value === cat) || CATEGORIES[6];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-indigo-500" />
          <h2 className="text-sm font-semibold text-slate-700">Weekly Goals</h2>
          {completedGoals.length > 0 && (
            <Badge className="bg-emerald-100 text-emerald-700 text-xs border-0">
              <Trophy className="w-3 h-3 mr-1" />{completedGoals.length} done
            </Badge>
          )}
        </div>
        <Button size="sm" variant="ghost" onClick={() => setShowForm(s => !s)} className="h-7 px-2 text-xs text-indigo-600">
          {showForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
          {!showForm && 'Add Goal'}
        </Button>
      </div>

      {/* Encouraging notifications */}
      {nearingGoals.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border border-amber-200 rounded-xl p-3">
          <p className="text-xs font-semibold text-amber-800 inline-flex items-center gap-1"><WinEmoji emoji="🌟" size={12} className="inline-block align-middle" /> Almost there!</p>
          {nearingGoals.map(g => (
            <p key={g.id} className="text-xs text-amber-700 mt-0.5">
              "{g.title}" — {g.progress}/{g.target} {g.unit}. You're so close!
            </p>
          ))}
        </motion.div>
      )}

      {/* Add form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <Card className="border border-indigo-100 shadow-sm">
              <CardContent className="p-4 space-y-3">
                <input
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                  placeholder="Goal title e.g. Log mood 5 times"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                />
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-xs text-slate-500 mb-1 block">Target</label>
                    <input type="number" min={1} max={100}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                      value={form.target}
                      onChange={e => setForm(f => ({ ...f, target: Number(e.target.value) }))}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-slate-500 mb-1 block">Unit</label>
                    <input
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                      value={form.unit}
                      placeholder="times, hours…"
                      onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Category</label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map(c => (
                      <button key={c.value}
                        onClick={() => setForm(f => ({ ...f, category: c.value, color: c.color }))}
                        className={`text-xs px-2 py-1 rounded-full border transition-all inline-flex items-center gap-1 ${form.category === c.value ? 'text-white border-transparent' : 'bg-white text-slate-600 border-slate-200'}`}
                        style={{ background: form.category === c.value ? c.color : undefined }}>
                        <WinEmoji emoji={c.emoji} size={12} className="inline-block align-middle" /> {c.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Button className="w-full text-sm" style={{ background: form.color }} onClick={handleCreate}>
                  Create Goal
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Goals list */}
      {goals.length === 0 && !showForm && (
        <p className="text-xs text-slate-400 text-center py-4">No goals this week. Add one to get started!</p>
      )}

      {goals.map(goal => {
        const pct = Math.min(100, Math.round(((goal.progress || 0) / goal.target) * 100));
        const done = pct >= 100;
        const cm = catMeta(goal.category);
        return (
          <Card key={goal.id} className={`border-0 shadow-sm transition-all ${done ? 'bg-emerald-50' : 'bg-white'}`}>
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <WinEmoji emoji={catMeta(goal.category).emoji} size={16} className="inline-block align-middle" />
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${done ? 'text-emerald-700 line-through' : 'text-slate-800'}`}>{goal.title}</p>
                    <p className="text-xs text-slate-400">{goal.progress || 0} / {goal.target} {goal.unit}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => updateProgress(goal, -1)} className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                  <button onClick={() => updateProgress(goal, 1)} className="w-6 h-6 rounded-full flex items-center justify-center hover:opacity-80"
                    style={{ background: goal.color || cm.color }}>
                    <ChevronUp className="w-3.5 h-3.5 text-white" />
                  </button>
                  <button onClick={() => deleteGoal(goal.id)} className="w-6 h-6 rounded-full bg-red-50 flex items-center justify-center hover:bg-red-100 ml-1">
                    <Trash2 className="w-3 h-3 text-red-400" />
                  </button>
                </div>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-1.5 rounded-full"
                  style={{ background: done ? '#10b981' : (goal.color || cm.color) }}
                />
              </div>
              {done && <p className="text-xs text-emerald-600 font-semibold mt-1 inline-flex items-center gap-1"><WinEmoji emoji="🎉" size={12} className="inline-block align-middle" /> Goal completed!</p>}
              {!done && pct >= 75 && <p className="text-xs text-amber-600 mt-1 inline-flex items-center gap-1">Almost there — keep going! <WinEmoji emoji="💪" size={12} className="inline-block align-middle" /></p>}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}