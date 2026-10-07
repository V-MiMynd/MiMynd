import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Mail, Plus, Pencil, Trash2, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ContactActions from '@/components/ContactActions';
import ContactConsentStatus from '@/components/ContactConsentStatus';
import ComputerCallNote from '@/components/ComputerCallNote';
import EmergencyContactNameField from '@/components/EmergencyContactNameField';
import { CARRIERS, carrierLabel } from '@/lib/carriers';

const MAX_CONTACTS = 3;

// Lets the user save up to 3 trusted people they can call or text in a hard moment.
// If a contact has no phone number they can add an email instead, which is the
// channel we use to alert that person when things get extreme.
export default function EmergencyContactsCard({ contacts = [] }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null); // null | 'new' | contact id
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', relationship: '', phone: '', email: '', carrier: '' });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['emergencyContacts'] });
  const reset = () => { setForm({ name: '', relationship: '', phone: '', email: '', carrier: '' }); setError(''); setEditing(null); };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name.trim(),
        relationship: form.relationship.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        carrier: form.phone.trim() ? form.carrier : '',
      };
      let saved;
      if (editing === 'new') {
        saved = await base44.entities.EmergencyContact.create({ ...payload, sort_order: contacts.length });
      } else {
        saved = await base44.entities.EmergencyContact.update(editing, payload);
      }
      // Ask them first: MiMynd emails the contact to check they are okay being
      // this person's emergency contact. No reply counts as a yes.
      if (payload.email) {
        try { await base44.functions.invoke('sendContactConsent', { contact_id: saved.id }); }
        catch { /* contact is saved; the card offers to send the message again */ }
      }
      return saved;
    },
    onSuccess: () => { invalidate(); reset(); },
    onError: (e) => setError(e?.message || 'Could not save that contact. Please try again.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.EmergencyContact.delete(id),
    onSuccess: () => { invalidate(); setConfirmId(null); },
  });

  const startAdd = () => { setForm({ name: '', relationship: '', phone: '', email: '', carrier: '' }); setError(''); setEditing('new'); };
  const startEdit = (c) => {
    setForm({ name: c.name || '', relationship: c.relationship || '', phone: c.phone || '', email: c.email || '', carrier: c.carrier || '' });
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
    <div className="rounded-3xl overflow-hidden shadow-lg border border-primary/20 bg-card">
      <div className="bg-gradient-to-r from-primary to-accent p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-white fill-white" />
            <span className="font-black text-sm text-white">Emergency Contacts</span>
          </div>
          <span className="text-xs bg-white/25 text-white px-2 py-0.5 rounded-full font-bold">
            {contacts.length}/{MAX_CONTACTS}
          </span>
        </div>
        <p className="text-white/85 text-xs mt-1">People you can call, text, or email whenever things feel heavy.</p>
      </div>

      <div className="p-3 space-y-3">
        <EmergencyContactNameField />

        <div className="rounded-2xl border border-primary/15 bg-primary/5 p-3">
          <p className="text-xs font-bold text-foreground">What this section does</p>
          <ul className="mt-1.5 space-y-1 text-[11px] text-muted-foreground leading-snug">
            <li>
              <span className="font-bold text-foreground">Reach them fast.</span> Call, text, or email them any time things feel heavy.
            </li>
            <li>
              <span className="font-bold text-foreground">We ask them first.</span> Adding someone emails them to check they are okay with it. No reply counts as a yes, and they can say no any time.
            </li>
            <li>
              <span className="font-bold text-foreground">Crisis check-in.</span> If your check-ins or writing show you might be in crisis, we email and text them to ask them to check in on you.
            </li>
            <li>
              <span className="font-bold text-foreground">Nothing private is shared.</span> What you write is never sent — they only get a nudge to reach out.
            </li>
          </ul>
        </div>

        {contacts.length === 0 && editing !== 'new' && (
          <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-5 text-center">
            <p className="text-sm font-semibold text-slate-700">Add someone you trust</p>
            <p className="text-xs text-slate-500 mt-1 mb-3">
              Save up to 3 people. If you're ever in crisis, we'll let them know to check in on you.
            </p>
            <Button onClick={startAdd} className="rounded-xl font-bold">
              <Plus className="w-4 h-4 mr-1.5" /> Add a contact
            </Button>
          </div>
        )}

        {contacts.map((c, i) => {
          return (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center font-black flex-shrink-0">
                {(c.name || '?').trim().charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 leading-tight truncate">{c.name}</p>
                {c.relationship && <p className="text-xs text-slate-500">{c.relationship}</p>}
                {c.phone && (
                  <p className="text-sm font-semibold text-slate-700 mt-1">
                    {c.phone}{c.carrier ? ` · ${carrierLabel(c.carrier)}` : ''}
                  </p>
                )}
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

            <ContactActions contact={c} />
            <ContactConsentStatus contact={c} />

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

        <ComputerCallNote contacts={contacts} />

        {editing && (
          <form onSubmit={submit} className="rounded-2xl border border-primary/25 bg-primary/5 p-3 space-y-2.5">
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
            {form.phone.trim() && (
              <div>
                <Label className="text-xs">Mobile carrier (optional)</Label>
                <Select value={form.carrier || undefined} onValueChange={(v) => setForm((f) => ({ ...f, carrier: v }))}>
                  <SelectTrigger className="mt-1 rounded-xl">
                    <SelectValue placeholder="Select their carrier" />
                  </SelectTrigger>
                  <SelectContent>
                    {CARRIERS.map((c) => (
                      <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-slate-500 mt-1">Only needed if texts don't reach them.</p>
              </div>
            )}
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
            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-2xl border-2 border-dashed border-primary/40 text-primary text-sm font-bold hover:bg-primary/10 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add another contact
          </button>
        )}
      </div>
    </div>
  );
}