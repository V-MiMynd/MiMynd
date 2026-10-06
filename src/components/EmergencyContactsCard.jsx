import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Phone, MessageSquare, Mail, Plus, Pencil, Trash2, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { telHref, smsHref, copyText } from '@/lib/phone';

const MAX_CONTACTS = 2;

// Lets the user save 1-2 trusted people they can call or text in a hard moment.
// If a contact has no phone number they can add an email instead, which is the
// channel we use to alert that person when things get extreme.
export default function EmergencyContactsCard({ contacts = [] }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null); // null | 'new' | contact id
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', relationship: '', phone: '', email: '' });
  const [copied, setCopied] = useState(null); // { id, channel } just copied

  // A phone or tablet hands tel:/sms: straight to the dialer. A computer has no
  // dialer, so there we copy the number instead — that's what actually lets
  // someone reach the person from a desktop.
  const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches;

  const handleReach = (contact, channel) => {
    if (isTouch) return;
    const value = channel === 'email' ? contact.email : contact.phone;
    if (!value) return;
    copyText(value).then((ok) => { if (ok) setCopied({ id: contact.id, channel }); });
  };

  const COPIED_MESSAGE = {
    call: 'Number copied. Dial it from your phone.',
    text: 'Number copied. Text it from your phone.',
    email: 'Address copied. Email them from your phone or mail app.',
  };

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 2600);
    return () => clearTimeout(t);
  }, [copied]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['emergencyContacts'] });
  const reset = () => { setForm({ name: '', relationship: '', phone: '', email: '' }); setError(''); setEditing(null); };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name.trim(),
        relationship: form.relationship.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      };
      if (editing === 'new') {
        return base44.entities.EmergencyContact.create({ ...payload, sort_order: contacts.length });
      }
      return base44.entities.EmergencyContact.update(editing, payload);
    },
    onSuccess: () => { invalidate(); reset(); },
    onError: (e) => setError(e?.message || 'Could not save that contact. Please try again.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.EmergencyContact.delete(id),
    onSuccess: () => { invalidate(); setConfirmId(null); },
  });

  const startAdd = () => { setForm({ name: '', relationship: '', phone: '', email: '' }); setError(''); setEditing('new'); };
  const startEdit = (c) => {
    setForm({ name: c.name || '', relationship: c.relationship || '', phone: c.phone || '', email: c.email || '' });
    setError('');
    setEditing(c.id);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Please add a name.'); return; }
    if (!form.phone.trim() && !form.email.trim()) { setError('Add a phone number or an email so we can reach them.'); return; }
    setError('');
    saveMutation.mutate();
  };

  const canAddMore = contacts.length < MAX_CONTACTS;

  return (
    <div className="rounded-3xl overflow-hidden shadow-lg border border-rose-200/70 bg-card">
      <div className="bg-gradient-to-r from-rose-500 to-pink-500 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-white fill-white" />
            <span className="font-black text-sm text-white">Emergency Contacts</span>
          </div>
          <span className="text-xs bg-white/25 text-white px-2 py-0.5 rounded-full font-bold">
            {contacts.length}/{MAX_CONTACTS}
          </span>
        </div>
        <p className="text-white/85 text-xs mt-1">People you can call or text whenever things feel heavy.</p>
      </div>

      <div className="p-3 space-y-3">
        {contacts.length === 0 && editing !== 'new' && (
          <div className="rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50/50 p-5 text-center">
            <p className="text-sm font-semibold text-slate-700">Add someone you trust</p>
            <p className="text-xs text-slate-500 mt-1 mb-3">
              Save up to 2 people. If you're ever in crisis, we'll let them know to check in on you.
            </p>
            <Button onClick={startAdd} className="rounded-xl font-bold">
              <Plus className="w-4 h-4 mr-1.5" /> Add a contact
            </Button>
          </div>
        )}

        {contacts.map((c, i) => {
          const tel = telHref(c.phone);
          const sms = smsHref(c.phone);
          return (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center font-black flex-shrink-0">
                {(c.name || '?').trim().charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 leading-tight truncate">{c.name}</p>
                {c.relationship && <p className="text-xs text-slate-500">{c.relationship}</p>}
                {c.phone && <p className="text-sm font-semibold text-slate-700 mt-1">{c.phone}</p>}
                {c.email && <p className="text-xs text-slate-500 truncate">{c.email}</p>}
                {!c.email && (
                  <p className="text-[11px] text-amber-600 mt-1 flex items-center gap-1">
                    <Mail className="w-3 h-3" /> Add an email so we can alert them if you're ever in crisis.
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-1 flex-shrink-0">
                <button
                  onClick={() => startEdit(c)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                  aria-label={`Edit ${c.name}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setConfirmId(c.id)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  aria-label={`Remove ${c.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-2 mt-3">
              {tel && (
                <a href={tel} onClick={() => handleReach(c, 'call')} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold active:scale-[0.98] transition-transform">
                  <Phone className="w-4 h-4" /> Call
                </a>
              )}
              {sms && (
                <a href={sms} onClick={() => handleReach(c, 'text')} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-accent text-accent-foreground text-sm font-bold active:scale-[0.98] transition-transform">
                  <MessageSquare className="w-4 h-4" /> Text
                </a>
              )}
              {c.email && (
                <a href={`mailto:${c.email}`} onClick={() => handleReach(c, 'email')} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-secondary text-secondary-foreground text-sm font-bold active:scale-[0.98] transition-transform">
                  <Mail className="w-4 h-4" /> Email
                </a>
              )}
            </div>

            {copied?.id === c.id && (
              <p className="text-[11px] font-bold text-emerald-600 mt-1.5 text-center">
                {COPIED_MESSAGE[copied.channel]}
              </p>
            )}

            {confirmId === c.id && (
              <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2">
                <span className="text-xs font-semibold text-red-700">Remove {c.name}?</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setConfirmId(null)}>Keep</Button>
                  <Button
                    size="sm"
                    className="h-7 text-xs bg-red-600 hover:bg-red-500"
                    onClick={() => deleteMutation.mutate(c.id)}
                    disabled={deleteMutation.isPending}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
          );
        })}

        {editing && (
          <form onSubmit={submit} className="rounded-2xl border border-rose-200 bg-rose-50/60 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-800">{editing === 'new' ? 'Add a contact' : 'Edit contact'}</p>
              <button type="button" onClick={reset} className="text-slate-400 hover:text-slate-600" aria-label="Cancel">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <Label className="text-xs">Name</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Mom" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs">Relationship (optional)</Label>
              <Input value={form.relationship} onChange={(e) => setForm((f) => ({ ...f, relationship: e.target.value }))} placeholder="e.g. Mom, best friend, coach" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs">Phone number</Label>
              <Input type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="e.g. (555) 123-4567" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs">Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="name@example.com" className="mt-1 rounded-xl" />
            </div>
            <p className="text-[11px] text-slate-500">Add a phone number, an email, or both.</p>
            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
            <Button type="submit" disabled={saveMutation.isPending} className="w-full rounded-xl font-bold">
              {saveMutation.isPending ? 'Saving…' : 'Save contact'}
            </Button>
          </form>
        )}

        {!editing && contacts.length > 0 && canAddMore && (
          <button
            onClick={startAdd}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-2xl border-2 border-dashed border-rose-300 text-rose-600 text-sm font-bold hover:bg-rose-50 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add another contact
          </button>
        )}
      </div>
    </div>
  );
}