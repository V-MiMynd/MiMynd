import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import WinEmoji from '@/components/WinEmoji';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';

// Powers the "Worry Dump" de-stress tool (tool id: worry-time). Captures
// everything on the user's mind into a JournalEntry so it persists in the
// Feelings → Journal tab instead of vanishing when the popup closes.
export default function WorryDump() {
  const queryClient = useQueryClient();
  const [worries, setWorries] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const text = worries.trim();
    if (!text) return;
    setSaving(true);
    try {
      await base44.entities.JournalEntry.create({
        title: 'Worry Dump',
        content: text,
        tags: ['worry-dump'],
      });
      queryClient.invalidateQueries({ queryKey: ['journalEntries'] });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <div className="bg-emerald-50 rounded-xl p-4 text-center border border-emerald-200 my-3">
        <div className="text-3xl mb-2"><WinEmoji emoji="✅" size={28} className="inline-block align-middle" /></div>
        <p className="font-semibold text-emerald-700 text-sm">Worries dumped — saved to your journal.</p>
        <button
          onClick={() => { setSaved(false); setWorries(''); }}
          className="mt-2 text-xs text-emerald-600 underline"
        >
          Dump again
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 rounded-xl p-4 my-3 border border-slate-200">
      <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-3 inline-flex items-center gap-1">
        <WinEmoji emoji="🧠" size={12} className="inline-block align-middle" /> Worry Dump
      </p>
      <Textarea
        value={worries}
        onChange={(e) => setWorries(e.target.value)}
        rows={6}
        placeholder="Dump every worry in your head right now — no filtering, no fixing. Just get it out…"
        className="text-sm bg-white border-slate-200 resize-none"
      />
      <button
        onClick={save}
        disabled={saving || !worries.trim()}
        className="mt-3 w-full py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-400 to-purple-500 disabled:opacity-40 transition-all"
      >
        <span className="inline-flex items-center gap-1">
          {saving ? 'Saving…' : <>Save to Journal <WinEmoji emoji="📓" size={12} className="inline-block align-middle" /></>}
        </span>
      </button>
    </div>
  );
}