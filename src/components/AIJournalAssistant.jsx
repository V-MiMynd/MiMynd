import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Sparkles, RefreshCw, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import WinEmoji from '@/components/WinEmoji';

export default function AIJournalAssistant({ currentContent = '' }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleGenerate = async () => {
    if (!currentContent?.trim()) {
      setResult("Start writing your journal entry first, then I'll help you reflect on it.");
      return;
    }
    setLoading(true);
    setResult(null);

    const response = await base44.functions.invoke('reflectOnJournal', { content: currentContent });
    setResult(response.data.reflection);
    setLoading(false);
  };

  return (
    <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 overflow-hidden mt-4">
      <button
        onClick={() => { setOpen(o => !o); if (!open && !result) handleGenerate(); }}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-600" />
          <span className="text-sm font-semibold text-violet-700">AI Reflection</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-violet-500" /> : <ChevronDown className="w-4 h-4 text-violet-500" />}
      </button>

      {open && (
        <div className="px-4 pb-4">
          <div className="min-h-[80px]">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-6 text-violet-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-xs">Reflecting on your entry...</span>
              </div>
            ) : result ? (
              <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap bg-white/70 rounded-lg p-3">
                {result}
              </div>
            ) : (
              <p className="text-xs text-violet-400 text-center py-4 inline-flex items-center gap-1">
                Tap to get AI reflections on this entry <WinEmoji emoji="✨" size={12} className="inline-block align-middle" />
              </p>
            )}
          </div>

          {result && !loading && (
            <Button
              size="sm"
              variant="ghost"
              className="w-full mt-2 text-xs text-violet-600 hover:bg-violet-100"
              onClick={handleGenerate}
            >
              <RefreshCw className="w-3 h-3 mr-1" /> Regenerate
            </Button>
          )}
        </div>
      )}
    </div>
  );
}