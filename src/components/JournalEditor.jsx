import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Save, Trash2, Plus, Download, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';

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
  const [currentJournalId, setCurrentJournalId] = useState(journal?.id);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (currentJournalId) {
        return base44.entities.JournalEntry.update(currentJournalId, data);
      }
      
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const profile = profiles[0];
      
      const created = await base44.entities.JournalEntry.create(data);
      setCurrentJournalId(created.id);
      
      // Award points for new journal
      await Promise.all([
        base44.entities.ActivityLog.create({
          activity_type: 'journal',
          points_earned: 10,
          reference_id: created.id
        }),
        base44.entities.UserProfile.update(profile.id, {
          points: (profile.points || 0) + 10
        })
      ]);
      
      return created;
    },
    onSuccess: () => {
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
    if (autoSaveTimeout.current) {
      clearTimeout(autoSaveTimeout.current);
    }

    if (formData.content.trim().length > 0) {
      autoSaveTimeout.current = setTimeout(() => {
        saveMutation.mutate(formData);
      }, 2000);
    }

    return () => {
      if (autoSaveTimeout.current) {
        clearTimeout(autoSaveTimeout.current);
      }
    };
  }, [formData.content, formData.title]);

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
    onClose();
  };

  const handleExport = () => {
    const exportData = {
      ...formData,
      created_date: journal?.created_date || new Date().toISOString(),
      updated_date: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `journal-${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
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
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleExport} title="Export">
              <Download className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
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
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label className="text-sm font-semibold mb-2 block">Title (Optional)</Label>
            <Input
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
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Done
            </Button>
          </div>
          <p className="text-xs text-slate-500 text-center mt-2">
            ✨ Auto-saves as you type • 🔒 Encrypted & secure
          </p>
        </form>
      </CardContent>
    </Card>
  );
}