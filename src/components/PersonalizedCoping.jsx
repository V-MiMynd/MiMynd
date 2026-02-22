import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lightbulb, 
  Coffee, 
  Moon, 
  Heart,
  Brain,
  Timer,
  Check,
  AlertCircle
} from 'lucide-react';

export default function PersonalizedCoping({ todayTracker }) {
  const [brainDump, setBrainDump] = useState('');
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [completedAdvice, setCompletedAdvice] = useState([]);

  useEffect(() => {
    if (timerActive && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setTimerActive(false);
      setTimeLeft(120);
    }
  }, [timerActive, timeLeft]);

  const generateAdvice = () => {
    if (!todayTracker) {
      return [{
        id: 'no-data',
        icon: AlertCircle,
        title: "Complete Your Daily Tracker",
        description: "Track your day to get personalized coping strategies tailored to your needs.",
        actions: [],
        color: "from-slate-400 to-slate-500"
      }];
    }

    const advice = [];
    const { mood_score, pressure_score, sleep_hours, study_hours, social_energy, physical_symptoms } = todayTracker;

    // High stress + Low sleep
    if (pressure_score >= 7 && sleep_hours < 6.5) {
      advice.push({
        id: 'stress-sleep',
        icon: Moon,
        title: "Reduce Intensity Today",
        description: "You're stressed with poor sleep. Your brain needs recovery time.",
        actions: [
          "Try 25-minute study blocks with 5-min breaks",
          "Postpone non-urgent tasks if possible",
          "Aim for 8 hours sleep tonight",
          "No caffeine after 2pm"
        ],
        color: "from-indigo-400 to-indigo-500"
      });
    }

    // Emotional overload (low mood + high pressure)
    if (mood_score <= 4 && pressure_score >= 6) {
      advice.push({
        id: 'emotional-overload',
        icon: Heart,
        title: "Emotional Overload Detected",
        description: "You're feeling overwhelmed. Let's reset your system.",
        actions: [],
        hasGrounding: true,
        hasTimer: true,
        color: "from-rose-400 to-rose-500"
      });
    }

    // Physical symptoms present
    if (physical_symptoms && physical_symptoms.length >= 2) {
      advice.push({
        id: 'physical-symptoms',
        icon: AlertCircle,
        title: "Physical Stress Response",
        description: `Your body is showing ${physical_symptoms.length} stress symptoms: ${physical_symptoms.join(', ')}.`,
        actions: [
          "Try the 4-7-8 breathing technique (3 rounds)",
          "Do progressive muscle relaxation",
          "Take a 10-minute walk outside",
          "Drink water - dehydration worsens symptoms"
        ],
        color: "from-red-400 to-red-500"
      });
    }

    // Low social energy
    if (social_energy === 'very_low' || social_energy === 'low') {
      advice.push({
        id: 'low-energy',
        icon: Coffee,
        title: "Energy Conservation Mode",
        description: "Your social battery is low. Honor that today.",
        actions: [
          "It's okay to decline social plans",
          "Communicate boundaries: 'I need alone time'",
          "Do solo activities you enjoy",
          "Light stretch or gentle yoga instead of intense exercise"
        ],
        color: "from-amber-400 to-amber-500"
      });
    }

    // Overworking
    if (study_hours > 8) {
      advice.push({
        id: 'overworking',
        icon: Brain,
        title: "Overwork Warning",
        description: "You've studied over 8 hours. Diminishing returns set in.",
        actions: [
          "Stop studying now - your brain needs rest",
          "Do something completely different",
          "Return tomorrow with fresh perspective",
          "Quality > Quantity always"
        ],
        color: "from-purple-400 to-purple-500"
      });
    }

    // Generally doing okay
    if (advice.length === 0 && mood_score >= 6 && pressure_score <= 5) {
      advice.push({
        id: 'maintain',
        icon: Lightbulb,
        title: "Maintain Your Balance",
        description: "You're doing well! Here's how to keep it up.",
        actions: [
          "Keep your current sleep schedule",
          "Continue your self-care practices",
          "Check in with yourself regularly",
          "Help someone else today - it boosts mood"
        ],
        color: "from-emerald-400 to-emerald-500"
      });
    }

    return advice;
  };

  const advice = generateAdvice();

  const groundingPrompts = [
    "What am I feeling in my body right now?",
    "Name 3 things I can see around me",
    "What do I need most in this moment?",
    "One thing that went okay today was...",
    "I'm grateful for..."
  ];

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {advice.map((item, index) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur overflow-hidden">
            <div className={`h-2 bg-gradient-to-r ${item.color}`} />
            <CardContent className="p-5">
              <div className="flex items-start gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center flex-shrink-0`}>
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-800 text-lg">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{item.description}</p>
                </div>
              </div>

              {item.actions && item.actions.length > 0 && (
                <div className="space-y-2">
                  {item.actions.map((action, i) => (
                    <div key={i} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                      <button
                        onClick={() => setCompletedAdvice(prev => 
                          prev.includes(`${item.id}-${i}`) 
                            ? prev.filter(id => id !== `${item.id}-${i}`)
                            : [...prev, `${item.id}-${i}`]
                        )}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                          completedAdvice.includes(`${item.id}-${i}`)
                            ? 'bg-emerald-500 border-emerald-500'
                            : 'border-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {completedAdvice.includes(`${item.id}-${i}`) && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </button>
                      <span className={`text-sm ${
                        completedAdvice.includes(`${item.id}-${i}`) 
                          ? 'text-slate-400 line-through' 
                          : 'text-slate-700'
                      }`}>
                        {action}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {item.hasGrounding && (
                <div className="mt-4 space-y-3">
                  <div className="bg-rose-50 rounded-xl p-4">
                    <p className="text-sm font-semibold text-rose-900 mb-3">Space to Brain Dump</p>
                    <Textarea
                      value={brainDump}
                      onChange={(e) => setBrainDump(e.target.value)}
                      placeholder="Let it all out here... no judgment, no structure needed. Just write."
                      className="min-h-[120px] mb-3 bg-white"
                    />
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-rose-700">Grounding Prompts:</p>
                      {groundingPrompts.map((prompt, i) => (
                        <p key={i} className="text-xs text-rose-600">• {prompt}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {item.hasTimer && (
                <div className="mt-4 bg-blue-50 rounded-xl p-4">
                  <p className="text-sm font-semibold text-blue-900 mb-3">2-Minute Reset Timer</p>
                  <p className="text-xs text-blue-700 mb-3">
                    Do something you enjoy: doodle, listen to a song, pet your cat, stare out the window...
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 text-center">
                      <div className="text-3xl font-bold text-blue-600">
                        {formatTime(timeLeft)}
                      </div>
                    </div>
                    <Button
                      onClick={() => {
                        if (timerActive) {
                          setTimerActive(false);
                          setTimeLeft(120);
                        } else {
                          setTimerActive(true);
                        }
                      }}
                      className={timerActive ? "bg-red-500 hover:bg-red-600" : "bg-blue-500 hover:bg-blue-600"}
                    >
                      <Timer className="w-4 h-4 mr-2" />
                      {timerActive ? 'Stop' : 'Start'}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}