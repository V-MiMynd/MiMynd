import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Save, Trash2, Plus, Download, Check, MessageCircle, PenLine, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { triggerLeafReward } from '@/components/LeafRewardToast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import AIJournalAssistant from './AIJournalAssistant';
import WinEmoji from '@/components/WinEmoji';
import { detectCrisis } from '@/lib/crisisKeywords';
import CrisisAlertCard from '@/components/CrisisAlertCard';

export default function JournalEditor({ journal, onClose }) {
  const queryClient = useQueryClient();
  const isEditing = !!journal;
  const autoSaveTimeout = useRef(null);
  const [showSaved, setShowSaved] = useState(false);

  const [formData, setFormData] = useState({
    title: journal?.title || '',
    content: journal?.content || '',
    tags: journal?.tags || [],
  });

  const [newTag, setNewTag] = useState('');
  const [talkMode, setTalkMode] = useState(false);
  const [talkText, setTalkText] = useState('');
  const [polishing, setPolishing] = useState(false);
  const [currentJournalId, setCurrentJournalId] = useState(journal?.id);

  const crisisDetected = detectCrisis((formData.title || '') + ' ' + (formData.content || ''));

  const leafRewardRef = useRef({ amount: 15, prevLeaves: 0, isNew: false });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (currentJournalId) {
        return base44.entities.JournalEntry.update(currentJournalId, data);
      }
      
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const profile = profiles[0];
      leafRewardRef.current = { amount: 15, prevLeaves: profile?.leaves || 0, isNew: true };
      
      const created = await base44.entities.JournalEntry.create(data);
      setCurrentJournalId(created.id);
      
      // Award points + leaves for new journal
      await Promise.all([
        base44.entities.ActivityLog.create({
          activity_type: 'journal',
          points_earned: 10,
          reference_id: created.id
        }),
        base44.entities.UserProfile.update(profile.id, {
          points: (profile.points || 0) + 10,
          leaves: (profile.leaves || 0) + 15,
        })
      ]);
      
      return created;
    },
    onSuccess: () => {
      if (leafRewardRef.current.isNew) {
        triggerLeafReward(leafRewardRef.current.amount, leafRewardRef.current.prevLeaves);
        leafRewardRef.current.isNew = false;
      }
      queryClient.invalidateQueries({ queryKey: ['journalEntries'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 2000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.JournalEntry.delete(currentJournalId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['journalEntries'] });
      onClose();
    },
  });

  useEffect(() => {
    if (!formData.content.trim()) return;
    if (autoSaveTimeout.current) clearTimeout(autoSaveTimeout.current);
    autoSaveTimeout.current = setTimeout(() => {
      saveMutation.mutate(formData);
    }, 1000);
    return () => clearTimeout(autoSaveTimeout.current);
  }, [formData.content, formData.title, formData.tags]);

  const handlePolish = async () => {
    if (!talkText.trim()) return;
    setPolishing(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `The following is a raw, unfiltered personal journal entry written casually. Rewrite it as a clean, readable, first-person journal entry. Keep the meaning, tone, and personal details intact — just make it flow better, fix grammar, and organize it into paragraphs. Do NOT add anything new or change the meaning.\n\nRaw entry:\n${talkText}`
    });
    setFormData(prev => ({ ...prev, content: result }));
    setTalkMode(false);
    setPolishing(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
    onClose();
  };

  const TAG_COLORS = ['#7c3aed', '#2563eb', '#16a34a', '#db2777', '#0891b2', '#d97706'];

  const handleExport = () => {
    const j = { ...formData, created_date: journal?.created_date || new Date().toISOString() };
    const tagColors = (j.tags || []).map((tag, i) => `<span style="color:${TAG_COLORS[i % TAG_COLORS.length]};font-size:14px;font-weight:600;margin-right:14px;">${tag}</span>`).join('');
    const date = j.created_date ? new Date(j.created_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
    const content = (j.content || '').replace(/<[^>]+>/g, ' ').trim();
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${j.title || 'Journal Entry'}</title></head>
<body style="background:#ffffff;margin:0;padding:52px 56px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <h1 style="font-size:48px;font-weight:800;color:#1d3fbd;margin:0 0 6px 0;line-height:1.1;">${j.title || 'Untitled'}</h1>
  ${date ? `<p style="font-size:13px;color:#94a3b8;margin:0 0 12px 0;">${date}</p>` : ''}
  ${tagColors ? `<div style="margin-bottom:24px;">${tagColors}</div>` : '<div style="margin-bottom:24px;"></div>'}
  <p style="font-size:18px;color:#0f172a;line-height:1.75;margin:0;white-space:pre-wrap;">${content}</p>
</body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${j.title || 'journal'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tagToRemove)
    }));
  };

  return (
    <Card className="bg-white border-0 shadow-xl max-h-[80vh] overflow-y-auto">
      <CardHeader className="border-b sticky top-0 bg-white z-10">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{isEditing ? 'Edit Journal Entry' : 'New Journal Entry'}</CardTitle>
            {showSaved && (
              <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                <Check className="w-3 h-3" />
                <span>Auto-saved</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => setTalkMode(m => !m)} title="Talk mode" className="text-xs gap-1 min-h-[44px] min-w-[44px]">
              {talkMode ? <PenLine className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
              {talkMode ? 'Write' : 'Talk'}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleExport} title="Export" className="min-h-[44px] min-w-[44px]">
              <Download className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose} className="min-h-[44px] min-w-[44px]">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
        {journal?.created_date && (
          <p className="text-xs text-slate-500 mt-1">
            Created {format(new Date(journal.created_date), 'MMM d, yyyy h:mm a')}
          </p>
        )}
      </CardHeader>
      <CardContent className="p-6">
        {crisisDetected && (
          <div className="mb-4">
            <CrisisAlertCard animate={false} />
          </div>
        )}
        {talkMode && (
          <div className="mb-4 bg-violet-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-violet-700 mb-1 flex items-center gap-1"><MessageCircle className="w-4 h-4" /> Talk about your day</p>
            <p className="text-xs text-violet-500 mb-3">Just type freely — don't worry about grammar or structure. AI will tidy it up into a proper journal entry.</p>
            <textarea
              value={talkText}
              onChange={e => setTalkText(e.target.value)}
              placeholder="Today was kind of rough because... I woke up late and then... honestly I felt really good when..."
              className="w-full min-h-[160px] border border-violet-200 rounded-lg px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-violet-400 resize-none bg-white"
            />
            <Button type="button" onClick={handlePolish} disabled={!talkText.trim() || polishing}
              className="mt-2 w-full bg-violet-600 hover:bg-violet-700 text-white">
              {polishing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Polishing...</> : <><WinEmoji emoji="✨" size={14} className="inline-block align-middle mr-2" /> Polish with AI</>}
            </Button>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label className="text-sm font-semibold mb-2 block">Title (Optional)</Label>
            <input
              className="w-full border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Give your entry a title..."
            />
          </div>

          <div>
            <Label className="text-sm font-semibold mb-2 block">What's on your mind?</Label>
            <Textarea
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Write freely... this is your space."
              className="min-h-[250px]"
              required
            />
          </div>

          <div>
            <Label className="text-sm font-semibold mb-2 block">Tags</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add a tag..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
              <Button type="button" size="icon" onClick={addTag}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {formData.tags.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {formData.tags.map((tag) => (
                  <Badge 
                    key={tag} 
                    className="bg-violet-100 text-violet-700 cursor-pointer hover:bg-violet-200"
                    onClick={() => removeTag(tag)}
                  >
                    {tag}
                    <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-4">
            {currentJournalId && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (confirm('Delete this journal entry? This cannot be undone.')) {
                    deleteMutation.mutate();
                  }
                }}
                disabled={deleteMutation.isPending}
                className="min-h-[44px]"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Done
            </Button>
          </div>
          <p className="text-xs text-slate-500 text-center mt-2 inline-flex items-center gap-1">
            <WinEmoji emoji="✨" size={12} className="inline-block align-middle" /> Auto-saves as you type • <WinEmoji emoji="🔒" size={12} className="inline-block align-middle" /> Private to you
          </p>
        </form>

        <AIJournalAssistant currentContent={formData.content} />
      </CardContent>
    </Card>
  );
}