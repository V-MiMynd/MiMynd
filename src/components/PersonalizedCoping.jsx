import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion } from 'framer-motion';
import { 
  Lightbulb, Coffee, Moon, Heart, Brain, Timer, Check, AlertCircle, Phone, MessageSquare
} from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

// Detect distress signals in recent journal entries (no AI — pure keyword analysis)
import { detectCrisis } from '@/lib/crisisKeywords';
import { detectTopics } from '@/lib/crisisTopics';
const NEGATIVE_RE = /overwhelm|too much|can't cope|falling apart|breaking down|drowning|exhausted|anxious|anxiety|worry|worried|scared|nervous|panic|alone|lonely|no one|isolated|struggling|can't do this|giving up|hopeless|pointless|don't see the point|need help|talk to someone|please help/i;

function detectJournalThemes(journals = []) {
  const recent = journals.slice(0, 5);
  const texts = recent.map(j => ((j.title || '') + ' ' + (j.content || '')).toLowerCase());
  const text = texts.join(' ');
  return {
    overwhelmed: /overwhelm|too much|can't cope|falling apart|breaking down|drowning|exhausted/i.test(text),
    anxious: /anxious|anxiety|worry|worried|scared|nervous|panic/i.test(text),
    lonely: /alone|lonely|no one|isolated|friendless|left out/i.test(text),
    struggling: /struggling|can't do this|giving up|hopeless|pointless|don't see the point/i.test(text),
    helpNeeded: /need help|talk to someone|don't know what to do|please help/i.test(text),
    crisis: detectCrisis(text),
    negativeCount: texts.filter(t => NEGATIVE_RE.test(t)).length,
  };
}

const MOOD_TOOL_MAP = {
  struggling: {
    color: 'from-red-50 to-rose-50',
    bar: 'bg-red-400',
    emoji: '💔', label: 'Your last journal shows you\'re struggling',
    tools: [
      { emoji: '🌬️', name: 'Box Breathing', desc: 'Slow down your nervous system in 4 minutes', link: 'CopingMechanisms' },
      { emoji: '✍️', name: 'Brain Dump', desc: 'Get the weight out of your head onto paper', link: 'CopingMechanisms' },
      { emoji: '💬', name: 'Talk to Someone', desc: 'Peer support or crisis line — you don\'t have to do this alone', link: 'Support' },
    ],
  },
  low: {
    color: 'from-orange-50 to-amber-50',
    bar: 'bg-orange-400',
    emoji: '😔', label: 'Your last journal shows you\'re feeling low',
    tools: [
      { emoji: '🎵', name: 'Music Reset', desc: 'Play a song that matches or lifts your mood', link: 'CopingMechanisms' },
      { emoji: '🚶', name: 'Movement Break', desc: 'Even 5 minutes outside changes your state', link: 'CopingMechanisms' },
      { emoji: '📓', name: 'Gratitude Prompt', desc: 'Name one small thing that went okay today', link: 'CopingMechanisms' },
    ],
  },
  okay: {
    color: 'from-yellow-50 to-lime-50',
    bar: 'bg-yellow-400',
    emoji: '😐', label: 'Your last journal — you seem okay but unsettled',
    tools: [
      { emoji: '🧘', name: 'Mindful Pause', desc: '3-minute body scan to reconnect with yourself', link: 'CopingMechanisms' },
      { emoji: '📋', name: 'Priority Reset', desc: 'Write your top 3 tasks to reduce mental clutter', link: 'CopingMechanisms' },
    ],
  },
};

function JournalMoodBanner({ journals }) {
  const latest = journals?.[0];
  if (!latest?.mood) return null;
  const config = MOOD_TOOL_MAP[latest.mood];
  if (!config) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card className={`border-0 shadow-lg bg-gradient-to-br ${config.color} overflow-hidden`}>
        <div className={`h-1.5 ${config.bar}`} />
        <CardContent className="p-4">
          <p className="text-sm font-semibold text-slate-700 mb-3 inline-flex items-center gap-1"><WinEmoji emoji={config.emoji} size={14} className="inline-block align-middle" /> {config.label}</p>
          <div className="space-y-2">
            {config.tools.map((tool) => (
              <Link key={tool.name} to={createPageUrl(tool.link)}>
                <div className="flex items-center gap-3 bg-white/70 rounded-xl px-3 py-2.5 hover:bg-white transition-colors">
                  <WinEmoji emoji={tool.emoji} size={20} className="inline-block align-middle flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{tool.name}</p>
                    <p className="text-xs text-slate-500 truncate">{tool.desc}</p>
                  </div>
                  <span className="text-slate-300 text-xs">→</span>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function PersonalizedCoping({ todayTracker, journals = [] }) {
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

  const journalThemes = detectJournalThemes(journals);

  const generateAdvice = () => {
    if (!todayTracker) {
      return [{
        id: 'no-data',
        icon: AlertCircle,
        title: "Complete Your Daily Tracker",
        description: "Track your day to get personalized coping strategies tailored to your needs.",
        actions: [],
      }];
    }

    const advice = [];
    const { mood_score, pressure_score, sleep_hours, study_hours, social_energy, physical_symptoms } = todayTracker;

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
      });
    }

    if (mood_score <= 4 && pressure_score >= 6) {
      advice.push({
        id: 'emotional-overload',
        icon: Heart,
        title: "Emotional Overload Detected",
        description: "You're feeling overwhelmed. Let's reset your system.",
        actions: [],
        hasGrounding: true,
        hasTimer: true,
      });
    }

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
      });
    }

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
      });
    }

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
      });
    }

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
      });
    }

    return advice;
  };

  // Journal-based nudges
  const journalNudges = [];
  if (journalThemes.overwhelmed || journalThemes.struggling) {
    journalNudges.push({
      id: 'journal-overwhelmed',
      icon: Heart,
      title: "Your journal shows you're carrying a lot",
      description: "You've been writing about feeling overwhelmed. That takes courage to put into words.",
      actions: [
        "Try writing one small thing you can control right now",
        "Use the 5-4-3-2-1 grounding technique",
        "Talk to someone you trust — even a short chat helps"
      ],
    });
  }
  if (journalThemes.anxious) {
    journalNudges.push({
      id: 'journal-anxious',
      icon: Brain,
      title: "Anxiety patterns in your writing",
      description: "Your recent entries reflect worry or nervousness. Let's work with that.",
      actions: [
        "Try box breathing (4 counts in, hold, out, hold)",
        "Write down the worry, then write the realistic outcome",
        "Limit news/social media for the next hour"
      ],
    });
  }
  if (journalThemes.lonely) {
    journalNudges.push({
      id: 'journal-lonely',
      icon: Coffee,
      title: "Loneliness comes through in your journal",
      description: "Feeling disconnected is hard. You don't have to fix it overnight.",
      actions: [
        "Send one message to someone you trust",
        "Consider joining a club or study group",
        "Peer support is available — see the Support tab"
      ],
    });
  }

  const advice = generateAdvice();
  const allAdvice = [...advice, ...journalNudges];
  const latestJournalMood = journals?.[0]?.mood;

  const crisisInTracker = !!(todayTracker?.notes && detectCrisis(todayTracker.notes));
  const crisisDetected = journalThemes.crisis || crisisInTracker;
  // The Trevor Project is for LGBTQ+ young people, so it is only offered when the
  // user's own writing points that way. 988 and the text lines cover anything.
  const lgbtqSupport = detectTopics(
    (journals || []).map((j) => `${j.title || ''} ${j.content || ''}`).join(' ')
  ).includes('lgbtq');
  // Only gently suggest talking to someone when tough feelings show up repeatedly
  // across multiple recent journal entries — not on a single heavy entry.
  const showSupportNudge = !crisisDetected && journalThemes.negativeCount >= 3;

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
      {['struggling', 'low', 'okay'].includes(latestJournalMood) && (
        <JournalMoodBanner journals={journals} />
      )}

      {crisisDetected && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="crisis-safety border-2 border-red-300 bg-red-50 shadow-lg overflow-hidden">
            <div className="h-1.5 bg-red-500" />
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <h3 className="font-bold text-red-800">You deserve support right now</h3>
              </div>
              <p className="text-sm text-red-700 mb-3">Something you wrote sounds really heavy. Please reach out to someone trained — you matter, and free, confidential help is available 24/7.</p>
              <div className="grid gap-2">
                <a href="tel:988" className="flex items-center gap-2 p-2.5 bg-white rounded-xl text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors"><Phone className="w-4 h-4" /> Call 988 — Suicide & Crisis Lifeline</a>
                <a href="sms:988" className="flex items-center gap-2 p-2.5 bg-white rounded-xl text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors"><MessageSquare className="w-4 h-4" /> Text 988</a>
                <a href="sms:741741?body=HELLO" className="flex items-center gap-2 p-2.5 bg-white rounded-xl text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors"><MessageSquare className="w-4 h-4" /> Text 741741 — Crisis Text Line</a>
                {lgbtqSupport && (
                  <a href="tel:18664887386" className="flex items-center gap-2 p-2.5 bg-white rounded-xl text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors"><Phone className="w-4 h-4" /> Trevor Project (LGBTQ+) — 1-866-488-7386</a>
                )}
              </div>
              <p className="text-xs text-red-600 mt-3">If you're in immediate danger, call 911. You don't have to go through this alone.</p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {showSupportNudge && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-50 to-indigo-50 overflow-hidden">
            <div className="h-1.5 bg-violet-400" />
            <CardContent className="p-5 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-violet-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-violet-800 mb-1">It sounds like a lot has been weighing on you lately</p>
                <p className="text-xs text-violet-600 mb-3">Your recent entries show a recurring pattern of tough feelings. Talking to someone you trust can really help.</p>
                <div className="flex gap-2 flex-wrap">
                  <Link to={createPageUrl('Support')} className="text-xs bg-violet-100 text-violet-700 px-3 py-1.5 rounded-lg font-medium hover:bg-violet-200 transition-colors">Find someone to talk to →</Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {allAdvice.map((item, index) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur overflow-hidden">
            <div className="h-1.5 bg-primary" />
            <CardContent className="p-5">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-6 h-6 text-primary-foreground" />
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
                      <div className="text-3xl font-bold text-blue-600">{formatTime(timeLeft)}</div>
                    </div>
                    <Button
                      onClick={() => {
                        if (timerActive) { setTimerActive(false); setTimeLeft(120); }
                        else { setTimerActive(true); }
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