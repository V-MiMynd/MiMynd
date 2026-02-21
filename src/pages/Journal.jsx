import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Plus, 
  BookOpen, 
  X,
  Save,
  Trash2,
  ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import MoodSelector from '@/components/MoodSelector';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const suggestedTags = ['gratitude', 'stress', 'growth', 'goals', 'reflection', 'relationships'];

export default function Journal() {
  const [isWriting, setIsWriting] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [mood, setMood] = useState(null);
  const [tags, setTags] = useState([]);
  const [deleteId, setDeleteId] = useState(null);
  const queryClient = useQueryClient();

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['journalEntries'],
    queryFn: () => base44.entities.JournalEntry.list('-created_date'),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => base44.entities.JournalEntry.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['journalEntries'] });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.JournalEntry.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['journalEntries'] });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.JournalEntry.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['journalEntries'] });
      setDeleteId(null);
      resetForm();
    },
  });

  const resetForm = () => {
    setIsWriting(false);
    setSelectedEntry(null);
    setContent('');
    setTitle('');
    setMood(null);
    setTags([]);
  };

  const openEntry = (entry) => {
    setSelectedEntry(entry);
    setContent(entry.content);
    setTitle(entry.title || '');
    setMood(entry.mood);
    setTags(entry.tags || []);
    setIsWriting(true);
  };

  const handleSave = () => {
    const data = {
      content,
      title: title || undefined,
      mood: mood || undefined,
      tags: tags.length > 0 ? tags : undefined,
    };

    if (selectedEntry) {
      updateMutation.mutate({ id: selectedEntry.id, data });
    } else {
      saveMutation.mutate(data);
    }
  };

  const toggleTag = (tag) => {
    setTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  // Writing view
  if (isWriting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-sage-50/20">
        <div className="max-w-2xl mx-auto px-4 py-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" onClick={resetForm} className="text-slate-500">
              <X className="w-5 h-5 mr-1" />
              Cancel
            </Button>
            <div className="flex gap-2">
              {selectedEntry && (
                <Button 
                  variant="ghost" 
                  onClick={() => setDeleteId(selectedEntry.id)}
                  className="text-red-500 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
              <Button 
                onClick={handleSave}
                disabled={!content.trim() || saveMutation.isPending || updateMutation.isPending}
                className="bg-violet-600 hover:bg-violet-700"
              >
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </div>

          {/* Title */}
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your entry a title (optional)"
            className="text-xl font-semibold border-0 bg-transparent px-0 focus-visible:ring-0 placeholder:text-slate-300 mb-2"
          />

          <p className="text-sm text-slate-400 mb-4">
            {format(selectedEntry ? new Date(selectedEntry.created_date) : new Date(), 'EEEE, MMMM d, yyyy')}
          </p>

          {/* Content */}
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind? Write freely..."
            className="min-h-[300px] border-0 bg-transparent resize-none focus-visible:ring-0 text-slate-700 text-lg leading-relaxed placeholder:text-slate-300"
            autoFocus
          />

          {/* Mood */}
          <div className="mt-8 mb-6">
            <p className="text-sm font-medium text-slate-600 mb-3">How are you feeling?</p>
            <MoodSelector selected={mood} onSelect={setMood} size="small" />
          </div>

          {/* Tags */}
          <div>
            <p className="text-sm font-medium text-slate-600 mb-3">Add tags</p>
            <div className="flex flex-wrap gap-2">
              {suggestedTags.map((tag) => (
                <Badge
                  key={tag}
                  variant={tags.includes(tag) ? "default" : "outline"}
                  className={`cursor-pointer transition-all ${
                    tags.includes(tag) 
                      ? 'bg-violet-600 hover:bg-violet-700' 
                      : 'hover:bg-slate-100'
                  }`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your journal entry.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => deleteMutation.mutate(deleteId)}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  // List view
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-sage-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Link to={createPageUrl('Home')} className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-4">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">Journal</h1>
          <p className="text-slate-500 mt-1">Your private space for reflection</p>
        </motion.div>

        {/* New Entry Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Button
            onClick={() => setIsWriting(true)}
            className="w-full bg-gradient-to-r from-violet-500 to-violet-600 hover:from-violet-600 hover:to-violet-700 text-white py-6 rounded-2xl shadow-lg shadow-violet-200/50 mb-6"
          >
            <Plus className="w-5 h-5 mr-2" />
            Write New Entry
          </Button>
        </motion.div>

        {/* Entries List */}
        {entries.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-3"
          >
            <AnimatePresence>
              {entries.map((entry, index) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className="border-0 shadow-sm bg-white/80 backdrop-blur cursor-pointer hover:shadow-md transition-all"
                    onClick={() => openEntry(entry)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                          <BookOpen className="w-5 h-5 text-violet-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          {entry.title && (
                            <h3 className="font-semibold text-slate-800 truncate">{entry.title}</h3>
                          )}
                          <p className="text-sm text-slate-500 line-clamp-2 mt-0.5">
                            {entry.content}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-slate-400">
                              {format(new Date(entry.created_date), 'MMM d, yyyy')}
                            </span>
                            {entry.tags?.slice(0, 2).map(tag => (
                              <Badge key={tag} variant="secondary" className="text-xs bg-violet-50 text-violet-600">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-300 flex-shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center py-12"
          >
            <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-10 h-10 text-violet-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700">Start Your Journal</h3>
            <p className="text-slate-500 mt-2 max-w-xs mx-auto">
              Writing helps process emotions and track your growth over time.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}