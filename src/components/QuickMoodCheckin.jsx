import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import MoodSelector from './MoodSelector';
import { Sparkles, Check, Leaf } from 'lucide-react';
import { addBiomeCurrency } from '@/lib/biomeCurrency';
import WinEmoji from '@/components/WinEmoji';
import { detectCrisis } from '@/lib/crisisKeywords';
import CrisisAlertCard from '@/components/CrisisAlertCard';

const activities = [
  { id: 'studying', label: 'Studying', icon: '📚' },
  { id: 'exercise', label: 'Exercise', icon: '🏃' },
  { id: 'social', label: 'Socializing', icon: '👥' },
  { id: 'sleep', label: 'Good Sleep', icon: '😴' },
  { id: 'nature', label: 'Nature', icon: '🌿' },
  { id: 'creative', label: 'Creative', icon: '🎨' },
];

const stressors = [
  { id: 'exams', label: 'Exams / Tests', emoji: '📝' },
  { id: 'homework', label: 'Homework Overload', emoji: '📖' },
  { id: 'social_pressure', label: 'Social Pressure', emoji: '👥' },
  { id: 'friendship_conflict', label: 'Friend Drama', emoji: '💔' },
  { id: 'family', label: 'Family Stress', emoji: '🏠' },
  { id: 'future_anxiety', label: 'Future / College', emoji: '🎓' },
  { id: 'self_image', label: 'Self-Image', emoji: '🪞' },
  { id: 'extracurriculars', label: 'Extracurriculars', emoji: '🏅' },
  { id: 'none', label: 'Nothing major', emoji: '✅' },
];

const STRESSED_MOODS = ['low', 'struggling', 'okay'];

export default function QuickMoodCheckin({ onComplete }) {
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState(null);
  const [selectedStressors, setSelectedStressors] = useState([]);
  const [selectedActivities, setSelectedActivities] = useState([]);
  const [note, setNote] = useState('');
  const [showCrisis, setShowCrisis] = useState(false);
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const entry = await base44.entities.MoodEntry.create(data);
      // Award +5 leaves for logging mood
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      if (profiles[0]) {
        await base44.entities.UserProfile.update(profiles[0].id, {
          balances: addBiomeCurrency(profiles[0], 5).balances,
        });
      }
      return entry;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['moodEntries'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      const crisis = detectCrisis(variables?.note || '');
      setShowCrisis(crisis);
      setStep(4);
      if (!crisis) setTimeout(() => onComplete?.(variables), 1500);
    },
  });

  const toggleActivity = (id) => {
    setSelectedActivities(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const toggleStressor = (id) => {
    setSelectedStressors(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    const allActivities = [...selectedActivities, ...selectedStressors.filter(s => s !== 'none')];
    saveMutation.mutate({
      mood,
      activities: allActivities,
      note: note || undefined,
    });
  };

  // After selecting mood, go to stressor step if stressed, else activities
  const handleMoodSelect = (m) => {
    setMood(m);
    setStep(STRESSED_MOODS.includes(m) ? 1.5 : 2);
  };

  return (
    <Card className="bg-gradient-to-br from-sage-50 to-white border-0 shadow-xl shadow-sage-200/50 overflow-hidden">
      <CardContent className="p-6">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="text-center">
                <h3 className="text-lg font-semibold text-slate-800">How are you feeling right now?</h3>
                <p className="text-sm text-slate-500 mt-1">Take a moment to check in with yourself</p>
              </div>
              <MoodSelector selected={mood} onSelect={handleMoodSelect} />
            </motion.div>
          )}

          {step === 1.5 && (
            <motion.div
              key="step1.5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="text-center">
                <h3 className="text-lg font-semibold text-slate-800">What's weighing on you?</h3>
                <p className="text-sm text-slate-500 mt-1">Select any stressors — this helps us suggest better coping tools</p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {stressors.map((s) => (
                  <motion.button
                    key={s.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => toggleStressor(s.id)}
                    className={`px-3 py-2 rounded-full text-sm font-medium transition-all inline-flex items-center gap-1 ${
                      selectedStressors.includes(s.id)
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <WinEmoji emoji={s.emoji} size={14} className="inline-block align-middle" /> {s.label}
                  </motion.button>
                ))}
              </div>
              <div className="flex justify-center gap-2 pt-2">
                <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                <Button onClick={() => setStep(2)} className="bg-sage-600 hover:bg-sage-700">
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="text-center">
                <h3 className="text-lg font-semibold text-slate-800">What's been part of your day?</h3>
                <p className="text-sm text-slate-500 mt-1">Select any that apply</p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {activities.map((activity) => (
                  <motion.button
                    key={activity.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggleActivity(activity.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all inline-flex items-center gap-1 ${
                      selectedActivities.includes(activity.id)
                        ? 'bg-sage-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <WinEmoji emoji={activity.icon} size={14} className="inline-block align-middle" /> {activity.label}
                  </motion.button>
                ))}
              </div>
              <div className="flex justify-center gap-2 pt-2">
                <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                <Button onClick={() => setStep(3)} className="bg-sage-600 hover:bg-sage-700">
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="text-center">
                <h3 className="text-lg font-semibold text-slate-800">Anything else on your mind?</h3>
                <p className="text-sm text-slate-500 mt-1">Optional: add a note</p>
              </div>
              <Textarea 
                placeholder="Write a quick thought or skip this step..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="min-h-[100px] resize-none border-slate-200 focus:border-sage-400"
              />
              <div className="flex justify-center gap-2">
                <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
                <Button 
                  onClick={handleSubmit} 
                  disabled={saveMutation.isPending}
                  className="bg-sage-600 hover:bg-sage-700"
                >
                  {saveMutation.isPending ? 'Saving...' : 'Complete Check-in'}
                </Button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={showCrisis ? "py-2" : "text-center py-8"}
            >
              {showCrisis ? (
                <>
                  <div className="text-center mb-3">
                    <h3 className="text-lg font-semibold text-slate-800">Check-in saved — you matter</h3>
                    <p className="text-sm text-slate-500 mt-1">Something you wrote sounds really heavy.</p>
                  </div>
                  <CrisisAlertCard animate={false} />
                  <div className="flex justify-center mt-2">
                    <Button variant="outline" onClick={() => onComplete?.({ mood, note })}>Close</Button>
                  </div>
                </>
              ) : (
                <>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.1 }}
                    className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <Check className="w-8 h-8 text-emerald-600" />
                  </motion.div>
                  <h3 className="text-lg font-semibold text-slate-800">Check-in Complete!</h3>
                  <p className="text-sm text-slate-500 mt-1">Thank you for taking this moment for yourself</p>
                  <div className="mt-3 inline-flex items-center gap-1 bg-green-50 border border-green-200 rounded-full px-3 py-1">
                    <Leaf className="w-4 h-4 text-green-600" />
                    <span className="text-xs font-semibold text-green-700">+5 earned!</span>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}