import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import ContactActions from '@/components/ContactActions';
import ComputerCallNote from '@/components/ComputerCallNote';
import ContactConsentStatus from '@/components/ContactConsentStatus';
import { lockSwipe } from '@/lib/swipeLock';
import { Heart } from 'lucide-react';

// The people the user saved, one tap away from wherever they are — so reaching
// out never requires leaving the page (or the moment) they're in.
export default function EmergencyContactsPopup({ open, onOpenChange }) {
  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ['emergencyContacts'],
    enabled: open,
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.EmergencyContact.filter({ created_by: user.email }, 'sort_order', 5);
    },
  });

  // Same rule as every other modal in the app: no swipe-to-change-tab while open.
  useEffect(() => {
    if (open) return lockSwipe();
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-left">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            Your emergency contacts
          </DialogTitle>
          <DialogDescription className="text-left">
            Call, text, or email someone you trust right from here. If your check-ins or writing show you might be in
            crisis, we ask them to check in on you.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 max-h-[60vh] overflow-y-auto">
          {isLoading && <p className="text-sm text-muted-foreground text-center py-4">Loading…</p>}

          {!isLoading && contacts.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No contacts saved yet. Add one from the Emergency Contacts card on Home.
            </p>
          )}

          {contacts.map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-muted/40 p-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center font-black flex-shrink-0">
                  {(c.name || '?').trim().charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground leading-tight truncate">{c.name}</p>
                  {c.relationship && <p className="text-xs text-muted-foreground">{c.relationship}</p>}
                  {c.phone && <p className="text-sm font-semibold text-foreground mt-0.5">{c.phone}</p>}
                  {c.email && <p className="text-xs text-muted-foreground truncate">{c.email}</p>}
                </div>
              </div>
              <ContactActions contact={c} />
              <ContactConsentStatus contact={c} />
            </div>
          ))}

          <ComputerCallNote contacts={contacts} />
        </div>
      </DialogContent>
    </Dialog>
  );
}