import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Phone, MessageSquare, Check, Users } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import MoodSelector from '@/components/MoodSelector';
import WinEmoji from '@/components/WinEmoji';
import NotMedicalAdvice from '@/components/NotMedicalAdvice';

// The dashboard for users under 13: the small, safe side of MiMynd. A mood
// check-in, calm-down tools, real help lines, and a nudge to keep a grown-up in
// the loop. No points, no shop, no chats with strangers.
const TILES = [
  { label: 'Calm down', hint: 'Breathe and settle', emoji: '🌬️', to: '/CopingMechanisms', tone: 'bg-primary text-primary-foreground' },
  { label: 'How I feel', hint: 'Moods and notes', emoji: '💭', to: '/Feelings', tone: 'bg-accent text-accent-foreground' },
  { label: 'Get help', hint: 'Real people, now', emoji: '🆘', to: '/CrisisSupport', tone: 'bg-secondary text-secondary-foreground' },
];

export default function HomeYounger() {
  const [saved, setSaved] = useState(false);
  const [picked, setPicked] = useState(null);
  const [failed, setFailed] = useState(false);
  const qc = useQueryClient();

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me(), retry: false });

  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const u = await base44.auth.me();
      const rows = await base44.entities.UserProfile.filter({ created_by: u.email });
      return rows[0] || null;
    },
    retry: false,
  });

  const { data: checkedInToday = false } = useQuery({
    queryKey: ['youngerMoodToday'],
    queryFn: async () => {
      const u = await base44.auth.me();
      const res = await base44.entities.MoodEntry.filter({ created_by: u.email }, { sort: '-created_date', limit: 5 });
      const today = new Date().toLocaleDateString('en-CA');
      return res.items.some((e) => e.created_date && new Date(e.created_date).toLocaleDateString('en-CA') === today);
    },
    retry: false,
  });

  const saveMood = useMutation({
    mutationFn: (mood) => base44.entities.MoodEntry.create({ mood }),
    onSuccess: () => {
      setSaved(true);
      qc.invalidateQueries({ queryKey: ['youngerMoodToday'] });
    },
    onError: () => {
      setFailed(true);
      setPicked(null);
    },
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = profile?.username || user?.full_name?.split(' ')[0] || 'friend';
  const showCheckin = !checkedInToday && !saved;

  return (
    <div className="min-h-screen lily-home">
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-28">

        <div className="relative overflow-hidden rounded-3xl mb-5 bg-primary p-5 lily-hero">
          <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-20">
            <WinEmoji emoji="🌱" size={64} />
          </div>
          <p className="text-white/70 text-sm font-medium">{greeting}</p>
          <h1 className="text-white text-2xl font-black mt-0.5 leading-tight">{name}</h1>
          <p className="text-white/80 text-sm mt-2 max-w-[85%]">
            This is your own quiet space. You can check in, calm down, or find someone to talk to.
          </p>
        </div>

        {/* Check in with how you feel */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-sm lily-checkin">
            {showCheckin ? (
              <>
                <p className="text-sm font-bold text-foreground">How are you feeling right now?</p>
                <p className="text-xs text-muted-foreground mt-1 mb-3">
                  There's no right answer. Tap the one that fits, and it's saved just for you.
                </p>
                <MoodSelector selected={picked} onSelect={(mood) => { setPicked(mood); saveMood.mutate(mood); }} />
                {saveMood.isPending && <p className="text-xs text-muted-foreground mt-3">Saving…</p>}
                {failed && <p className="text-xs text-destructive mt-3">That didn't save. Tap again and it should work.</p>}
              </>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <Check className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">You checked in today. Thank you.</p>
                  <Link to="/Feelings" className="text-xs font-semibold text-primary hover:underline">
                    See how your days have gone →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* The three things the younger path is for */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="mb-5">
          <div className="grid grid-cols-3 gap-2.5 lily-actions">
            {TILES.map((t) => (
              <Link key={t.label} to={t.to}>
                <motion.div
                  whileTap={{ scale: 0.95 }}
                  className={`rounded-2xl p-3 min-h-[92px] flex flex-col items-center justify-center text-center shadow-md ${t.tone}`}
                >
                  <WinEmoji emoji={t.emoji} size={28} className="block mb-1" />
                  <p className="text-xs font-bold leading-tight">{t.label}</p>
                  <p className="text-[10px] opacity-70 leading-tight mt-0.5">{t.hint}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Keep a grown-up in the loop */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} className="mb-5">
          <div className="rounded-3xl border border-border bg-muted/40 p-4 lily-support">
            <p className="text-sm font-bold text-foreground flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" /> Tell a grown-up you trust
            </p>
            <p className="text-xs text-muted-foreground mt-1.5">
              MiMynd works best when a parent, carer or someone at school knows how you're doing. If something
              feels too heavy, say it out loud to them — you don't have to carry it alone.
            </p>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <a href="tel:988" className="flex items-center justify-center gap-1.5 rounded-2xl bg-card border border-border py-2.5 text-xs font-bold text-foreground">
                <Phone className="w-3.5 h-3.5 text-primary" /> Call 988
              </a>
              <a href="sms:741741" className="flex items-center justify-center gap-1.5 rounded-2xl bg-card border border-border py-2.5 text-xs font-bold text-foreground">
                <MessageSquare className="w-3.5 h-3.5 text-primary" /> Text 741741
              </a>
            </div>
            <Link to="/CrisisSupport" className="block text-center text-xs font-bold text-primary hover:underline mt-3">
              More help, right now →
            </Link>
          </div>
        </motion.div>

        <NotMedicalAdvice />

      </div>
    </div>
  );
}