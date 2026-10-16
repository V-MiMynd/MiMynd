import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { startingBalances } from '@/lib/biomeCurrency';

// Lets the user say what their emergency contacts call them. Contacts have no
// way of knowing a MiMynd username, so this is the name that shows up in the
// check-in email and text. Left blank, we fall back to the name on their account.
export default function EmergencyContactNameField() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['contactDisplayName'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const profile = profiles[0] || null;
      return {
        profileId: profile?.id || null,
        saved: (profile?.contact_name || '').trim(),
        accountName: (user.full_name || '').trim(),
      };
    },
    staleTime: 60000,
  });

  const [value, setValue] = useState('');
  const [savedValue, setSavedValue] = useState('');

  useEffect(() => {
    if (!data) return;
    setValue(data.saved);
    setSavedValue(data.saved);
  }, [data?.saved, data?.profileId]);

  const save = useMutation({
    mutationFn: async () => {
      const clean = value.trim().slice(0, 60);
      if (data?.profileId) {
        return base44.entities.UserProfile.update(data.profileId, { contact_name: clean });
      }
      const user = await base44.auth.me();
      return base44.entities.UserProfile.create({
        contact_name: clean,
        user_email: user.email,
        balances: startingBalances(),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contactDisplayName'] }),
  });

  const dirty = value.trim() !== savedValue;

  return (
    <div className="rounded-2xl border border-primary/15 bg-card p-3">
      <Label htmlFor="contact-name" className="text-xs font-bold text-foreground">
        The name your contacts see
      </Label>
      <p className="text-[11px] text-muted-foreground leading-snug mt-0.5 mb-2">
        They don&apos;t know your MiMynd username, so this is the name we use in alerts.
        {data?.accountName ? ` Leave it blank to use ${data.accountName}.` : ''}
      </p>
      <div className="flex gap-2">
        <Input
          id="contact-name"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. Sam"
          maxLength={60}
          className="rounded-xl"
        />
        <Button
          onClick={() => save.mutate()}
          disabled={!dirty || save.isPending}
          className="rounded-xl font-bold flex-shrink-0 min-w-[76px]"
        >
          {save.isPending ? 'Saving…' : dirty ? 'Save' : <Check className="w-4 h-4" />}
        </Button>
      </div>
      {save.isError && <p className="text-[11px] font-semibold text-red-600 mt-1.5">Could not save that. Please try again.</p>}
    </div>
  );
}