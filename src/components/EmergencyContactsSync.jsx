import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

// An emergency contact answers the "is this okay?" email on their own device, so
// their answer would otherwise only reach this page after a manual reload. This
// keeps the contact list live: the moment they tap yes or no, the card on the
// user's page shows it, and they never see a stale "no reply yet" line.
export default function EmergencyContactsSync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribe = base44.entities.EmergencyContact.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['emergencyContacts'] });
    });
    return unsubscribe;
  }, [queryClient]);

  return null;
}