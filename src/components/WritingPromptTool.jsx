import React, { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import WinEmoji from '@/components/WinEmoji';

const PROMPT_CONFIGS = {
  'name-it-tame-it': {
    title: 'Name Your Emotion',
    prompts: [
      'What emotion am I feeling right now? Be specific (not just "bad" or "stressed"):',
      'Rate its intensity from 1-10:',
      'What triggered this feeling?',
      'After naming it out loud, how does it feel now?'
    ]
  },
  'worst-best-likely': {
    title: 'Reality Check Your Worry',
    prompts: [
      'What am I worried about? Describe the situation:',
      "What's the WORST that could realistically happen?",
      "What's the BEST outcome that could happen?",
      "What's MOST LIKELY to actually happen?"
    ]
  },
  'cognitive-reframing': {
    title: 'Challenge & Reframe',
    prompts: [
      'Write down the negative thought you want to challenge:',
      "What's the evidence FOR this thought being true?",
      "What's the evidence AGAINST this thought?",
      'Write a more balanced, realistic perspective:'
    ]
  },
  'behavioral-activation': {
    title: 'Activate Yourself',
    prompts: [
      'List 5 activities you used to enjoy (or have wanted to try):',
      'Which one feels most doable right now?',
      'What is one tiny step you can take TODAY toward that activity?',
      'How do you think you will feel after doing it?'
    ]
  }
};

export default function WritingPromptTool({ toolId }) {
  const config = PROMPT_CONFIGS[toolId];
  const [answers, setAnswers] = useState(config ? config.prompts.map(() => '') : []);
  const [saved, setSaved] = useState(false);

  if (!config) return null;

  const update = (i, val) => setAnswers(prev => prev.map((v, idx) => idx === i ? val : v));

  if (saved) return (
    <div className="bg-emerald-50 rounded-xl p-4 text-center border border-emerald-200 my-3">
      <div className="text-3xl mb-2"><WinEmoji emoji="✅" size={28} className="inline-block align-middle" /></div>
      <p className="font-semibold text-emerald-700 text-sm">Great reflection! Saved.</p>
      <button
        onClick={() => { setSaved(false); setAnswers(config.prompts.map(() => '')); }}
        className="mt-2 text-xs text-emerald-600 underline"
      >
        Clear & restart
      </button>
    </div>
  );

  return (
    <div className="bg-slate-50 rounded-xl p-4 my-3 border border-slate-200">
      <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-3 inline-flex items-center gap-1"><WinEmoji emoji="✍️" size={12} className="inline-block align-middle" /> {config.title}</p>
      <div className="space-y-3">
        {config.prompts.map((prompt, i) => (
          <div key={i}>
            <p className="text-xs text-slate-600 mb-1 font-medium">{i + 1}. {prompt}</p>
            <Textarea
              value={answers[i]}
              onChange={e => update(i, e.target.value)}
              rows={2}
              className="text-xs bg-white border-slate-200 resize-none"
              placeholder="Write here..."
            />
          </div>
        ))}
      </div>
      <button
        onClick={() => setSaved(true)}
        disabled={answers.every(a => !a.trim())}
        className="mt-3 w-full py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-400 to-purple-500 disabled:opacity-40 transition-all"
      >
        <span className="inline-flex items-center gap-1">Save Reflection <WinEmoji emoji="💾" size={12} className="inline-block align-middle" /></span>
      </button>
    </div>
  );
}