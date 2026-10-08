import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { X, Plus, Trash2, Save, Star, Moon } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { getBiomeBalance, addBiomeCurrency } from '@/lib/biomeCurrency';
import { triggerLeafReward } from '@/components/LeafRewardToast';
import WinEmoji from '@/components/WinEmoji';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { lockSwipe } from '@/lib/swipeLock';

const DISTURBANCE_OPTIONS = [
  'Stress/anxiety', 'Screen time', 'Caffeine', 'Noise', 'Uncomfortable bed',
  'Late studying', 'Too much light', 'Temperature', 'Ate late'
];

const QUALITY_LABELS = ['', 'Very Poor', 'Poor', 'Fair', 'Good', 'Excellent'];

// The user's own calendar day, read from the timezone the app has already saved
// for them (-5 for EST and so on). The browser clock alone would put a late-night
// check-in on tomorrow's date, so the saved offset is what decides the day.
function localDate(offsetHours) {
  const shifted = new Date(Date.now() + offsetHours * 60 * 60 * 1000);
  return shifted.toISOString().split('T')[0];
}

function calcHours(bed, wake) {
  const [bH, bM] = bed.split(':').map(Number);
  const [wH, wM] = wake.split(':').map(Number);
  let b = bH * 60 + bM, w = wH * 60 + wM;
  if (w <= b) w += 1440;
  return Math.round((w - b) / 60 * 10) / 10;
}

function StarRating({ value, onChange }) {
  return (
    <div className="flex gap-1.5 sm:gap-3">
      {[1, 2, 3, 4, 5].map(n => (
        <button type="button" key={n} onClick={() => onChange(n)} className="focus:outline-none p-0.5">
          <Star className={`w-7 h-7 sm:w-9 sm:h-9 transition-colors ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
        </button>
      ))}
    </div>
  );
}

const socialEnergyLevels = [
  { value: 'very_low', label: 'Very Low', color: 'bg-indigo-100 text-indigo-700' },
  { value: 'low', label: 'Low', color: 'bg-blue-100 text-blue-700' },
  { value: 'moderate', label: 'Moderate', color: 'bg-violet-100 text-violet-700' },
  { value: 'high', label: 'High', color: 'bg-teal-100 text-teal-700' },
  { value: 'very_high', label: 'Very High', color: 'bg-emerald-100 text-emerald-700' },
];

const commonSymptoms = [
  'Headache', 'Fatigue', 'Anxiety', 'Stomach ache', 'Muscle tension',
  'Insomnia', 'Racing heart', 'Nausea', 'Dizziness'
];

export default function DailyTrackerForm({ onClose, existingEntry, todayCount = 0 }) {
  const queryClient = useQueryClient();
  const leafRewardRef = React.useRef({ amount: 20, prevLeaves: 0 });

  // While the check-in form is open, disable the swipe-to-change-tab gesture.
  React.useEffect(() => lockSwipe(), []);

  // A new check-in is always for today, and where the app knows the user's
  // timezone it can fill that date in itself, so the date is never asked for.
  // With no timezone saved the picker stays, so the entry still lands on the day
  // the user means rather than on a guess.
  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
  });
  const autoDate = !existingEntry && typeof profile?.user_timezone_offset === 'number'
    ? localDate(profile.user_timezone_offset)
    : null;

  const [formData, setFormData] = useState({
    date: existingEntry?.date || '',
    mood_score: existingEntry?.mood_score ?? null,
    sleep_hours: existingEntry?.sleep_hours || 7,
    study_hours: existingEntry?.study_hours || 0,
    deadlines: existingEntry?.deadlines || [],
    social_energy: existingEntry?.social_energy || 'moderate',
    physical_symptoms: existingEntry?.physical_symptoms || [],
    pressure_score: existingEntry?.pressure_score ?? null,
    notes: existingEntry?.notes || '',
  });

  // Sleep log fields
  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [sleepQuality, setSleepQuality] = useState(0);
  const [hadDreams, setHadDreams] = useState(null);
  const [disturbances, setDisturbances] = useState([]);
  const derivedSleepHours = calcHours(bedtime, wakeTime);

  const toggleDisturbance = (d) =>
    setDisturbances(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const [newDeadline, setNewDeadline] = useState('');
  const [deadlinesToAdd, setDeadlinesToAdd] = useState(new Set());

  const toggleDeadlineForTodo = (deadline) => {
    setDeadlinesToAdd(prev => {
      const next = new Set(prev);
      next.has(deadline) ? next.delete(deadline) : next.add(deadline);
      return next;
    });
  };

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const profile = profiles[0];
      
      if (existingEntry) {
        return base44.entities.DailyTracker.update(existingEntry.id, data);
      }
      
      // Calculate streak
      const allTrackers = await base44.entities.DailyTracker.filter({ created_by: user.email }, '-date');
      const today = new Date(data.date);
      let streak = 1;
      
      for (let i = 0; i < allTrackers.length; i++) {
        const trackerDate = new Date(allTrackers[i].date);
        const daysDiff = Math.floor((today - trackerDate) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === streak) {
          streak++;
        } else if (daysDiff > streak) {
          break;
        }
      }
      
      const streakBonus = streak > 1 ? (streak - 1) * 5 : 0;
      const totalPoints = 10 + streakBonus;
      const totalLeaves = 20 + (streak > 1 ? (streak - 1) * 5 : 0);
      leafRewardRef.current = { amount: totalLeaves, prevLeaves: getBiomeBalance(profile) };
      
      // Award points for new daily tracker + streak bonus
      const deadlineItems = [...deadlinesToAdd].map(d => base44.entities.TodoItem.create({
        text: d, completed: false, color: '#6366f1', bold: false, italic: false,
        priority: 'high', source: 'deadline', deadline_ref: d, order: 999
      }));

      // Check if sleep log already exists for today
      const existingSleepLogs = await base44.entities.SleepLog.filter({ created_by: user.email, date: data.date });
      const sleepLogOps = existingSleepLogs.length === 0 && sleepQuality > 0 ? [
        base44.entities.SleepLog.create({
          date: data.date,
          sleep_hours: derivedSleepHours,
          sleep_quality: sleepQuality,
          bedtime,
          wake_time: wakeTime,
          disturbances,
          recommendations: ''
        })
      ] : [];

      // Also update sleep_hours on tracker data from derived hours
      data.sleep_hours = derivedSleepHours;

      await Promise.all([
        base44.entities.DailyTracker.create(data),
        base44.entities.ActivityLog.create({
          activity_type: 'daily_tracker',
          points_earned: totalPoints,
          reference_id: data.date
        }),
        base44.entities.UserProfile.update(profile.id, {
          points: (profile.points || 0) + totalPoints,
          balances: addBiomeCurrency(profile, totalLeaves).balances,
          current_streak: streak,
          longest_streak: Math.max(profile.longest_streak || 0, streak)
        }),
        ...deadlineItems,
        ...sleepLogOps
      ]);
    },
    onSuccess: (_, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['dailyTrackers'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      queryClient.invalidateQueries({ queryKey: ['todoItems'] });
      queryClient.invalidateQueries({ queryKey: ['activityLogs'] });
      queryClient.invalidateQueries({ queryKey: ['sleepLogs'] });
      queryClient.invalidateQueries({ queryKey: ['todaySleep'] });
      if (!existingEntry) triggerLeafReward(leafRewardRef.current.amount, leafRewardRef.current.prevLeaves);
      onClose();
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(autoDate ? { ...formData, date: autoDate } : formData);
  };

  const addDeadline = () => {
    if (newDeadline.trim()) {
      setFormData(prev => ({
        ...prev,
        deadlines: [...prev.deadlines, newDeadline.trim()]
      }));
      setNewDeadline('');
    }
  };

  const removeDeadline = (index) => {
    setFormData(prev => ({
      ...prev,
      deadlines: prev.deadlines.filter((_, i) => i !== index)
    }));
  };

  const toggleSymptom = (symptom) => {
    setFormData(prev => ({
      ...prev,
      physical_symptoms: prev.physical_symptoms.includes(symptom)
        ? prev.physical_symptoms.filter(s => s !== symptom)
        : [...prev.physical_symptoms, symptom]
    }));
  };

  return (
    <Card className="bg-white border-0 shadow-xl rounded-2xl max-h-[90vh] w-full max-w-full min-w-0 overflow-y-auto overflow-x-hidden overscroll-contain">
      <CardHeader className="border-b sticky top-0 bg-white z-10 rounded-t-2xl px-4 sm:px-6">
        <div className="flex items-center justify-between min-w-0">
          <CardTitle className="text-lg truncate">Daily Tracker</CardTitle>
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Tick marks for today's inputs */}
            {todayCount > 0 && (
              <div className="flex items-center gap-1">
                {Array.from({ length: todayCount }).map((_, i) => (
                  <div key={i} className="w-1.5 h-5 bg-teal-400 rounded-full" />
                ))}
                <span className="text-xs text-teal-600 ml-1">{todayCount}x today</span>
              </div>
            )}
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-5 min-w-0">
          {/* Date — already known from the saved timezone, so there is nothing to
              type. Only shown when the app has no timezone for this user. */}
          {autoDate ? (
            <p className="text-xs text-slate-500">
              Logging today,{' '}
              {new Date(`${autoDate}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}.
            </p>
          ) : (
            <div>
              <Label className="text-sm font-semibold">Date (MM/DD/YYYY)</Label>
              <div className="mt-1 rounded-lg overflow-hidden border border-input bg-white">
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full block bg-transparent border-0 rounded-none px-3 py-2 text-sm h-auto focus-visible:ring-0"
                  style={{ boxSizing: 'border-box', display: 'block', width: '100%', maxWidth: '100%', minWidth: 0 }}
                  required
                />
              </div>
            </div>
          )}

          {/* Mood Score */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">
              Mood Score: {formData.mood_score !== null ? `${formData.mood_score}/10` : 'tap to set'}
            </Label>
            <Slider
              value={formData.mood_score !== null ? [formData.mood_score] : [0]}
              onValueChange={([value]) => setFormData(prev => ({ ...prev, mood_score: value === 0 ? 1 : value }))}
              min={0}
              max={10}
              step={1}
              className="my-3"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-3">
              <span className="inline-flex items-center gap-1"><WinEmoji emoji="😢" size={12} className="inline-block align-middle" /> Very Low</span>
              <span className="inline-flex items-center gap-1"><WinEmoji emoji="😊" size={12} className="inline-block align-middle" /> Very High</span>
            </div>
          </div>

          {/* Sleep Section */}
          <div className="space-y-4 rounded-xl bg-indigo-50 p-4 border border-indigo-100">
            <div className="flex items-center gap-2 mb-1">
              <Moon className="w-4 h-4 text-indigo-500" />
              <Label className="text-sm font-bold text-indigo-700">Last Night's Sleep</Label>
            </div>

            {/* Bedtime / Wake time */}
            <div className="grid grid-cols-2 gap-3 min-w-0">
              <div className="min-w-0">
                <Label className="text-xs text-indigo-500 mb-1 block text-center">Bedtime</Label>
                <div className="rounded-lg overflow-hidden border border-indigo-200 bg-white">
                  <input type="time" value={bedtime} onChange={e => setBedtime(e.target.value)}
                    className="time-center w-full block bg-transparent border-0 rounded-none px-3 py-2 text-sm focus:outline-none"
                    style={{ boxSizing: 'border-box', display: 'block', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                </div>
              </div>
              <div className="min-w-0">
                <Label className="text-xs text-indigo-500 mb-1 block text-center">Wake time</Label>
                <div className="rounded-lg overflow-hidden border border-indigo-200 bg-white">
                  <input type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)}
                    className="time-center w-full block bg-transparent border-0 rounded-none px-3 py-2 text-sm focus:outline-none"
                    style={{ boxSizing: 'border-box', display: 'block', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                </div>
              </div>
            </div>
            <div className="bg-indigo-100 rounded-lg px-4 py-2 text-center">
              <span className="text-indigo-600 text-sm">That's </span>
              <span className="text-indigo-800 font-bold text-lg">{derivedSleepHours}h</span>
              <span className="text-indigo-600 text-sm"> of sleep</span>
            </div>

            {/* Quality */}
            <div>
              <Label className="text-xs text-indigo-500 mb-2 block">Sleep quality</Label>
              <StarRating value={sleepQuality} onChange={setSleepQuality} />
              {sleepQuality > 0 && <p className="text-xs text-amber-600 mt-1">{QUALITY_LABELS[sleepQuality]}</p>}
            </div>

            {/* Dreams */}
            <div>
              <Label className="text-xs text-indigo-500 mb-2 block">Dreams?</Label>
              <div className="flex gap-2">
                {[
                  { emoji: '😴', label: 'None', value: null },
                  { emoji: '✨', label: 'Pleasant', value: true },
                  { emoji: '😰', label: 'Nightmares', value: false },
                ].map(opt => (
                  <button type="button" key={String(opt.value)} onClick={() => setHadDreams(opt.value)}
                    className={`flex-1 min-w-0 px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium border transition-all ${
                      hadDreams === opt.value
                        ? 'bg-indigo-500 border-indigo-500 text-white'
                        : 'bg-white border-indigo-200 text-indigo-600'
                    }`}>
                    <><WinEmoji emoji={opt.emoji} size={14} className="inline-block align-middle" /> {opt.label}</>
                  </button>
                ))}
              </div>
            </div>

            {/* Disturbances */}
            <div>
              <Label className="text-xs text-indigo-500 mb-2 block">Disturbances? (optional)</Label>
              <div className="flex flex-wrap gap-1.5">
                {DISTURBANCE_OPTIONS.map(d => (
                  <button type="button" key={d} onClick={() => toggleDisturbance(d)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all border ${
                      disturbances.includes(d)
                        ? 'bg-indigo-500 border-indigo-500 text-white'
                        : 'bg-white border-indigo-200 text-indigo-600'
                    }`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Study Hours */}
          <div>
            <Label className="text-sm font-semibold">Study Hours Today</Label>
            <Input
              type="number"
              step="0.5"
              min="0"
              max="24"
              value={formData.study_hours}
              onChange={(e) => setFormData(prev => ({ ...prev, study_hours: parseFloat(e.target.value) }))}
              className="mt-1"
            />
          </div>

          {/* Deadlines */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Deadlines This Week</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                placeholder="Add a deadline..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addDeadline())}
                className="flex-1 min-w-0"
              />
              <Button type="button" size="icon" onClick={addDeadline} className="flex-shrink-0">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {formData.deadlines.map((deadline, index) => (
                <div key={index} className="flex items-center justify-between bg-slate-50 rounded-lg p-2 gap-2">
                  <span className="text-sm flex-1">{deadline}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeDeadline(index)}
                    className="h-6 w-6"
                  >
                    <Trash2 className="w-3 h-3 text-slate-400" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Social Energy */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Social Energy</Label>
            <div className="flex gap-2 flex-wrap">
              {socialEnergyLevels.map((level) => (
                <Button
                  key={level.value}
                  type="button"
                  variant={formData.social_energy === level.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFormData(prev => ({ ...prev, social_energy: level.value }))}
                  className={formData.social_energy === level.value ? level.color : ''}
                >
                  {level.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Physical Symptoms */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Physical Symptoms</Label>
            <div className="flex gap-2 flex-wrap">
              {commonSymptoms.map((symptom) => (
                <Badge
                  key={symptom}
                  variant={formData.physical_symptoms.includes(symptom) ? "default" : "outline"}
                  className={`cursor-pointer ${
                    formData.physical_symptoms.includes(symptom)
                      ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                      : 'hover:bg-slate-100'
                  }`}
                  onClick={() => toggleSymptom(symptom)}
                >
                  {symptom}
                </Badge>
              ))}
            </div>
          </div>

          {/* Pressure Score */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">
              Pressure Level: {formData.pressure_score !== null ? `${formData.pressure_score}/10` : 'tap to set'}
            </Label>
            <Slider
              value={formData.pressure_score !== null ? [formData.pressure_score] : [0]}
              onValueChange={([value]) => setFormData(prev => ({ ...prev, pressure_score: value === 0 ? 1 : value }))}
              min={0}
              max={10}
              step={1}
              className="my-3"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-3">
              <span className="inline-flex items-center gap-1"><WinEmoji emoji="😌" size={12} className="inline-block align-middle" /> Relaxed</span>
              <span className="inline-flex items-center gap-1"><WinEmoji emoji="😰" size={12} className="inline-block align-middle" /> Very Stressed</span>
            </div>
          </div>

          {/* Notes (More section) */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Additional Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Anything else you want to track today..."
              className="min-h-[100px]"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="flex-1 bg-indigo-500 hover:bg-indigo-600"
            >
              <Save className="w-4 h-4 mr-2" />
              {saveMutation.isPending ? 'Saving...' : 'Save Entry'}
            </Button>
          </div>
          {/* Spacer so the Save button can scroll clear of the fixed bottom nav on mobile */}
          <div aria-hidden="true" className="h-28" />
        </form>
      </CardContent>
    </Card>
  );
}