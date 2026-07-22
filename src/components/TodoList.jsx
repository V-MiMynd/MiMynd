import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit3, Check, Bold, Italic, RefreshCw, X, CheckSquare } from 'lucide-react';
import confetti from 'canvas-confetti';
import WinEmoji from '@/components/WinEmoji';

const COLORS = [
  '#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#64748b', '#0ea5e9', '#f97316'
];
const PRIORITY_META = {
  low: { label: 'Low', color: '#94a3b8' },
  medium: { label: 'Med', color: '#f59e0b' },
  high: { label: 'High', color: '#ef4444' },
};

function fireConfetti() {
  confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899'] });
}

export default function TodoList({ trackers = [] }) {
  const [editMode, setEditMode] = useState(false);
  const [newText, setNewText] = useState('');
  const [newColor, setNewColor] = useState('#6366f1');
  const [newPriority, setNewPriority] = useState('medium');
  const [newBold, setNewBold] = useState(false);
  const [newItalic, setNewItalic] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const inputRef = useRef();
  const queryClient = useQueryClient();

  const cleanupRan = useRef(false);

  const { data: todos = [], isSuccess } = useQuery({
    queryKey: ['todoItems'],
    queryFn: () => base44.entities.TodoItem.list('order', 200),
  });

  // Cleanup: run once after first successful load
  useEffect(() => {
    if (!isSuccess || !todos.length || cleanupRan.current) return;
    cleanupRan.current = true;

    const now = Date.now();
    const twoWeeksMs = 14 * 24 * 60 * 60 * 1000;
    const oneDayMs = 24 * 60 * 60 * 1000;

    const toDelete = new Set();

    todos.forEach(t => {
      if (!t.created_date) return;
      const age = now - new Date(t.created_date).getTime();
      if (age > twoWeeksMs) { toDelete.add(t.id); return; }
      if (t.completed && age > oneDayMs) { toDelete.add(t.id); return; }
    });

    // Deduplicate
    // Normalize text for fuzzy dedup (remove punctuation, extra spaces)
    const normalize = (s) => s.trim().toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ');

    const groups = {};
    todos.forEach(t => {
      if (toDelete.has(t.id)) return;
      const key = normalize(t.text);
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    const boldUpdates = [];
    Object.values(groups).forEach(group => {
      if (group.length <= 1) return;
      group.sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
      const [keep, ...dupes] = group;
      if (!keep.bold) boldUpdates.push(keep.id);
      dupes.forEach(d => toDelete.add(d.id));
    });

    if (toDelete.size === 0 && boldUpdates.length === 0) return;

    (async () => {
      await Promise.all([...toDelete].map(id => base44.entities.TodoItem.delete(id)));
      await Promise.all(boldUpdates.map(id => base44.entities.TodoItem.update(id, { bold: true })));
      queryClient.invalidateQueries({ queryKey: ['todoItems'] });
    })();
  }, [isSuccess]);

  // Sync deadlines from daily trackers
  useEffect(() => {
    if (!trackers.length || !todos) return;
    const allDeadlines = [];
    trackers.forEach(t => {
      (t.deadlines || []).forEach(d => allDeadlines.push(d));
    });
    const uniqueDeadlines = [...new Set(allDeadlines)];
    const existingDeadlineRefs = todos.filter(t => t.source === 'deadline').map(t => t.deadline_ref);
    const toAdd = uniqueDeadlines.filter(d => !existingDeadlineRefs.includes(d));
    toAdd.forEach(async (d) => {
      await base44.entities.TodoItem.create({
        text: d, completed: false, color: '#f59e0b', bold: false, italic: false,
        priority: 'high', source: 'deadline', deadline_ref: d, order: 999
      });
      queryClient.invalidateQueries({ queryKey: ['todoItems'] });
    });
  }, [trackers, todos]);

  const addTodo = async () => {
    if (!newText.trim()) return;
    const normalize = (s) => s.trim().toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ');
    const key = normalize(newText);
    const existing = todos.find(t => normalize(t.text) === key);
    const optimisticItem = {
      id: `optimistic-${Date.now()}`, text: newText.trim(), completed: false,
      color: newColor, bold: newBold, italic: newItalic, priority: newPriority, source: 'manual', order: todos.length
    };
    if (!existing) {
      queryClient.setQueryData(['todoItems'], old => [...(old || []), optimisticItem]);
    }
    setNewText('');
    if (existing) {
      await base44.entities.TodoItem.update(existing.id, { bold: true });
    } else {
      await base44.entities.TodoItem.create({
        text: optimisticItem.text, completed: false, color: newColor,
        bold: newBold, italic: newItalic, priority: newPriority, source: 'manual', order: todos.length
      });
    }
    queryClient.invalidateQueries({ queryKey: ['todoItems'] });
  };

  const toggleComplete = async (todo) => {
    const nowCompleted = !todo.completed;
    queryClient.setQueryData(['todoItems'], old => (old || []).map(t => t.id === todo.id ? { ...t, completed: nowCompleted } : t));
    if (nowCompleted) fireConfetti();
    await base44.entities.TodoItem.update(todo.id, { completed: nowCompleted });
    queryClient.invalidateQueries({ queryKey: ['todoItems'] });
  };

  const deleteTodo = async (id) => {
    queryClient.setQueryData(['todoItems'], old => (old || []).filter(t => t.id !== id));
    await base44.entities.TodoItem.delete(id);
    queryClient.invalidateQueries({ queryKey: ['todoItems'] });
  };

  const saveEdit = async (id) => {
    if (!editText.trim()) return;
    queryClient.setQueryData(['todoItems'], old => (old || []).map(t => t.id === id ? { ...t, text: editText.trim() } : t));
    setEditingId(null);
    await base44.entities.TodoItem.update(id, { text: editText.trim() });
    queryClient.invalidateQueries({ queryKey: ['todoItems'] });
  };

  const updateStyle = async (todo, changes) => {
    queryClient.setQueryData(['todoItems'], old => (old || []).map(t => t.id === todo.id ? { ...t, ...changes } : t));
    await base44.entities.TodoItem.update(todo.id, changes);
    queryClient.invalidateQueries({ queryKey: ['todoItems'] });
  };

  const pending = todos.filter(t => !t.completed);
  const completed = todos.filter(t => t.completed);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-indigo-500" />
          <h2 className="text-sm font-semibold text-slate-700">To-Do List</h2>
          {pending.length > 0 && (
            <span className="text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full">{pending.length}</span>
          )}
        </div>
        <Button size="sm" variant="ghost" onClick={() => setEditMode(s => !s)} className="h-7 px-2 text-xs text-indigo-600">
          <Edit3 className="w-3.5 h-3.5 mr-1" />{editMode ? 'Done' : 'Edit'}
        </Button>
      </div>

      {/* Add new item */}
      <AnimatePresence>
        {editMode && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <Card className="border border-indigo-100 shadow-sm">
              <CardContent className="p-3 space-y-2">
                <div className="flex gap-2">
                  <input
                    ref={inputRef}
                    className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                    placeholder="Add a task…"
                    value={newText}
                    onChange={e => setNewText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addTodo()}
                    style={{ color: newColor, fontWeight: newBold ? 'bold' : 'normal', fontStyle: newItalic ? 'italic' : 'normal' }}
                  />
                  <button onClick={addTodo} className="w-9 h-9 rounded-lg flex items-center justify-center text-white"
                    style={{ background: newColor }}>
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {/* Formatting toolbar */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Color swatches */}
                  <div className="flex gap-1">
                    {COLORS.map(c => (
                      <button key={c} onClick={() => setNewColor(c)}
                        className={`w-4 h-4 rounded-full transition-transform ${newColor === c ? 'scale-125 ring-2 ring-offset-1 ring-slate-300' : ''}`}
                        style={{ background: c }} />
                    ))}
                  </div>
                  <div className="flex gap-1 ml-auto">
                    <button onClick={() => setNewBold(b => !b)}
                      className={`w-7 h-7 rounded text-xs font-bold transition-all ${newBold ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
                      B
                    </button>
                    <button onClick={() => setNewItalic(b => !b)}
                      className={`w-7 h-7 rounded text-xs italic transition-all ${newItalic ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
                      I
                    </button>
                    {['low','medium','high'].map(p => (
                      <button key={p} onClick={() => setNewPriority(p)}
                        className={`text-xs px-1.5 py-0.5 rounded border transition-all ${newPriority === p ? 'text-white border-transparent' : 'bg-white text-slate-500 border-slate-200'}`}
                        style={{ background: newPriority === p ? PRIORITY_META[p].color : undefined }}>
                        {PRIORITY_META[p].label}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pending tasks */}
      {pending.length === 0 && completed.length === 0 && (
        <p className="text-xs text-slate-400 text-center py-4">No tasks yet. Tap Edit to add one!</p>
      )}

      <div className="space-y-2">
        <AnimatePresence>
          {pending.map(todo => (
            <motion.div key={todo.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
              <Card className="border-0 shadow-sm bg-white">
                <CardContent className="p-3 flex items-center gap-2">
                  {/* Complete checkbox */}
                  <button onClick={() => toggleComplete(todo)}
                    className="w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-all hover:scale-110"
                    style={{ borderColor: todo.color || '#6366f1' }}>
                  </button>

                  {/* Text / edit inline */}
                  <div className="flex-1 min-w-0">
                    {editingId === todo.id ? (
                      <input autoFocus className="w-full border-b border-indigo-300 text-sm focus:outline-none py-0.5"
                        value={editText} onChange={e => setEditText(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') saveEdit(todo.id); if (e.key === 'Escape') setEditingId(null); }}
                        onBlur={() => saveEdit(todo.id)}
                      />
                    ) : (
                      <p className="text-sm truncate"
                        style={{ color: todo.color || '#1e293b', fontWeight: todo.bold ? 'bold' : 'normal', fontStyle: todo.italic ? 'italic' : 'normal' }}>
                        {todo.source === 'deadline' && <span className="text-xs bg-amber-100 text-amber-700 rounded px-1 mr-1 inline-flex items-center gap-1"><WinEmoji emoji="📋" size={10} className="inline-block align-middle" /> deadline</span>}
                        {todo.text}
                      </p>
                    )}
                  </div>

                  {/* Priority dot */}
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PRIORITY_META[todo.priority || 'medium'].color }} />

                  {/* Always-visible X delete */}
                  <button onClick={() => deleteTodo(todo.id)}
                    className="w-11 h-11 rounded-full flex items-center justify-center text-slate-300 hover:text-red-400 hover:bg-red-50 flex-shrink-0 transition-colors">
                    <X className="w-4 h-4" />
                  </button>

                  {/* Edit controls */}
                  {editMode && (
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {/* Color picker inline */}
                      <div className="flex gap-0.5">
                        {COLORS.slice(0,5).map(c => (
                          <button key={c} onClick={() => updateStyle(todo, { color: c })}
                            className={`w-3 h-3 rounded-full ${todo.color === c ? 'ring-1 ring-offset-0.5 ring-slate-400' : ''}`}
                            style={{ background: c }} />
                        ))}
                      </div>
                      <button onClick={() => updateStyle(todo, { bold: !todo.bold })}
                        className={`w-5 h-5 rounded text-xs font-bold ${todo.bold ? 'bg-indigo-100 text-indigo-700' : 'text-slate-300'}`}>B</button>
                      <button onClick={() => updateStyle(todo, { italic: !todo.italic })}
                        className={`w-5 h-5 rounded text-xs italic ${todo.italic ? 'bg-indigo-100 text-indigo-700' : 'text-slate-300'}`}>I</button>
                      <button onClick={() => { setEditingId(todo.id); setEditText(todo.text); }}
                        className="w-11 h-11 rounded flex items-center justify-center text-slate-400 hover:text-indigo-500">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteTodo(todo.id)}
                        className="w-11 h-11 rounded flex items-center justify-center text-slate-300 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Completed tasks */}
      {completed.length > 0 && (
        <div>
          <p className="text-xs text-slate-400 mb-1.5">Completed ({completed.length})</p>
          <div className="space-y-1.5">
            {completed.map(todo => (
              <div key={todo.id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50">
                <button onClick={() => toggleComplete(todo)}
                  className="w-5 h-5 rounded flex-shrink-0 flex items-center justify-center"
                  style={{ background: todo.color || '#10b981' }}>
                  <Check className="w-3 h-3 text-white" />
                </button>
                <p className="flex-1 text-sm text-slate-400 line-through truncate">{todo.text}</p>
                <button onClick={() => deleteTodo(todo.id)}
                  className="w-11 h-11 flex items-center justify-center text-slate-300 hover:text-red-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}