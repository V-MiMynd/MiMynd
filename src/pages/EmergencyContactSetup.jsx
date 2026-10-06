import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import EmergencyContactsCard from '@/components/EmergencyContactsCard';
import WinEmoji from '@/components/WinEmoji';

// Required step for every account: at least one emergency contact before the
// app opens. Mirrors the age/consent gate — no nav, no way around it.
export default function EmergencyContactSetup() {
  const navigate = useNavigate();
  const { data: contacts = [] } = useQuery({
    queryKey: ['emergencyContacts'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.EmergencyContact.filter({ created_by: user.email }, 'sort_order', 5);
    },
  });

  const hasContact = contacts.length > 0;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <WinEmoji emoji="💜" size={36} />
          </div>
          <h1 className="text-2xl font-black text-foreground">Who can we call?</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Everyone on MiMynd saves at least one person they trust. It takes a minute, and it matters.
          </p>
        </div>

        <EmergencyContactsCard contacts={contacts} />

        <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
          If you're ever in crisis, we'll let them know to check in on you. Don't have someone to list right now? You can
          add a trusted adult, a school counselor, or a helpline you can reach.
        </p>

        {hasContact && (
          <Button className="w-full mt-4 rounded-2xl font-bold h-12" onClick={() => navigate('/')}>
            Continue to MiMynd
          </Button>
        )}
      </motion.div>
    </div>
  );
}