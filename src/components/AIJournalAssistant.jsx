import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Sparkles, Lightbulb, Search, RefreshCw, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const TABS = [
  { id: 'prompt', label: 'Daily Prompt', icon: Lightbulb },
  { id: 'patterns', label: 'Patterns', icon: Search },
  { id: 'reframe', label: 'Reframe', icon: RefreshCw },
];

export default function AIJournalAssistant({ moodEntries = [], trackers = [], journals = [], currentContent = '' }) {
  const [activeTab, setActiveTab] = useState('prompt');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const recentMoods = moodEntries.slice(0, 7).map(m => m.mood).join(', ') || 'unknown';
  const recentPressure = trackers.slice(0, 5).map(t => t.pressure_score).filter(Boolean).join(', ') || 'unknown';
  const recentActivities = trackers.slice(0, 3).flatMap(t => t.physical_symptoms || []).join(', ') || 'none';

  const handleGenerate = async (tab) => {
    setLoading(true);
    setResult(null);
    setActiveTab(tab);

    let prompt = '';

    if (tab === 'prompt') {
      prompt = `You are a compassionate journaling coach. Based on this user's recent emotional data, suggest 3 thoughtful, specific journaling prompts tailored to what they might be going through.

Recent moods (newest first): ${recentMoods}
Recent pressure levels (1-10): ${recentPressure}
Recent physical symptoms: ${recentActivities}

Return ONLY 3 journaling prompts, each on a new line starting with "•". Keep them warm, reflective, and non-clinical.`;
    }

    if (tab === 'patterns') {
      const recentJournals = journals.slice(0, 10).map(j => j.content).filter(Boolean).join('\n\n---\n\n');
      if (!recentJournals) {
        setResult('Write a few journal entries first, and I\'ll find patterns in your thoughts and emotions! 📝');
        setLoading(false);
        return;
      }
      prompt = `You are a thoughtful journaling analyst. Read the following recent journal entries and identify:
1. Recurring emotional themes (e.g., anxiety about work, gratitude, loneliness)
2. Common thought patterns (positive or negative)
3. One encouraging insight about the person's growth or resilience

Journal entries:
${recentJournals.substring(0, 3000)}

Provide a warm, supportive summary in 3-4 short paragraphs. Use simple language and be encouraging.`;
    }

    if (tab === 'reframe') {
      if (!currentContent?.trim()) {
        setResult('Start writing your journal entry first, then I\'ll help you reframe any negative thoughts I find. ✍️');
        setLoading(false);
        return;
      }
      prompt = `You are a compassionate cognitive-behavioral coach. Read this journal entry and:
1. Identify any negative thought patterns (e.g., catastrophizing, self-criticism, all-or-nothing thinking)
2. Offer a gentle, realistic reframe for each one
3. End with one affirming statement about the person's strength

Journal entry:
"${currentContent.substring(0, 2000)}"

Be warm, non-judgmental, and practical. Use simple language. Format with the negative thought clearly labeled, then the reframe below it.`;
    }

    const response = await base44.integrations.Core.InvokeLLM({ prompt });
    setResult(response);
    setLoading(false);
  };

  return (
    <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 overflow-hidden mt-4">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-600" />
          <span className="text-sm font-semibold text-violet-700">AI Journal Assistant</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-violet-500" /> : <ChevronDown className="w-4 h-4 text-violet-500" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-4 pb-4">
              {/* Tabs */}
              <div className="flex gap-1 mb-3 bg-white/60 rounded-lg p-1">
                {TABS.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => handleGenerate(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                      activeTab === tab.id
                        ? 'bg-white text-violet-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <tab.icon className="w-3 h-3" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Result */}
              <div className="min-h-[80px]">
                {loading ? (
                  <div className="flex items-center justify-center gap-2 py-6 text-violet-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-xs">Thinking...</span>
                  </div>
                ) : result ? (
                  <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap bg-white/70 rounded-lg p-3">
                    {result}
                  </div>
                ) : (
                  <p className="text-xs text-violet-400 text-center py-4">
                    Tap a tab above to get AI-powered insights ✨
                  </p>
                )}
              </div>

              {result && !loading && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="w-full mt-2 text-xs text-violet-600 hover:bg-violet-100"
                  onClick={() => handleGenerate(activeTab)}
                >
                  <RefreshCw className="w-3 h-3 mr-1" /> Regenerate
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}