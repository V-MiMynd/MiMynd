import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Sparkles, RefreshCw, Loader2, BookOpen, TrendingUp, Search } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const REPORTS = [
  { id: 'patterns', label: 'Emotional Patterns', icon: Search, description: 'Recurring themes across your entries' },
  { id: 'growth', label: 'Growth & Insights', icon: TrendingUp, description: 'What your writing reveals about you' },
];

export default function AIJournalReports({ journals = [] }) {
  const [activeReport, setActiveReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (journals.length < 3) {
    return (
      <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-5 text-center">
        <BookOpen className="w-8 h-8 text-violet-300 mx-auto mb-2" />
        <p className="text-sm font-medium text-violet-700">AI Journal Reports</p>
        <p className="text-xs text-violet-400 mt-1">Write at least 3 journal entries to unlock AI-powered reports about your emotional patterns.</p>
      </div>
    );
  }

  const handleGenerate = async (reportId) => {
    setActiveReport(reportId);
    setLoading(true);
    setResult(null);

    const recentJournals = journals.slice(0, 15).map((j, i) =>
      `Entry ${i + 1} (${j.title || 'Untitled'}):\n${(j.content || '').substring(0, 500)}`
    ).join('\n\n---\n\n');

    let prompt = '';

    if (reportId === 'patterns') {
      prompt = `You are a thoughtful journaling analyst. Read these journal entries and identify:
1. Recurring emotional themes (e.g. anxiety about deadlines, gratitude, loneliness, excitement)
2. Common thought patterns — both positive and ones that might be holding the person back
3. Topics or situations that appear most often

Journal entries:
${recentJournals.substring(0, 4000)}

Write a warm, supportive summary in 3-4 short paragraphs. Use simple language, be encouraging, and avoid clinical terms.`;
    }

    if (reportId === 'growth') {
      prompt = `You are a compassionate journaling coach. Read these journal entries and reflect on:
1. Signs of personal growth, resilience, or self-awareness shown across the entries
2. How the person's emotional tone has shifted (if noticeable)
3. One key strength you observe, and one gentle area to nurture further

Journal entries:
${recentJournals.substring(0, 4000)}

Write a warm, personal response in 3-4 short paragraphs. Be encouraging and specific — reference things actually mentioned in the entries.`;
    }

    const response = await base44.integrations.Core.InvokeLLM({ prompt });
    setResult(response);
    setLoading(false);
  };

  return (
    <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-violet-600" />
        <span className="text-sm font-semibold text-violet-700">AI Journal Reports</span>
        <span className="text-xs text-violet-400 ml-auto">{journals.length} entries</span>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        {REPORTS.map(report => {
          const Icon = report.icon;
          return (
            <button
              key={report.id}
              onClick={() => handleGenerate(report.id)}
              className={`text-left p-3 rounded-lg border transition-all ${
                activeReport === report.id
                  ? 'bg-white border-violet-300 shadow-sm'
                  : 'bg-white/60 border-transparent hover:bg-white/80'
              }`}
            >
              <Icon className="w-4 h-4 text-violet-500 mb-1" />
              <p className="text-xs font-semibold text-slate-700">{report.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{report.description}</p>
            </button>
          );
        })}
      </div>

      {(loading || result) && (
        <div className="min-h-[80px]">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-violet-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-xs">Analyzing your journal...</span>
            </div>
          ) : (
            <>
              <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap bg-white/70 rounded-lg p-3">
                {result}
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="w-full mt-2 text-xs text-violet-600 hover:bg-violet-100"
                onClick={() => handleGenerate(activeReport)}
              >
                <RefreshCw className="w-3 h-3 mr-1" /> Regenerate
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}