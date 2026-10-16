import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, ScrollText } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '@/lib/support';

// Grounded commitments, each tied to something the app actually does.
const COMMITMENTS = [
  { emoji: '🔒', title: 'Encryption in transit', desc: 'Your data is exchanged over secure HTTPS.' },
  { emoji: '🛡️', title: 'Access controls', desc: 'You can only ever see your own data — per-user isolation.' },
  { emoji: '📋', title: 'Audit trail', desc: 'Your in-app activity is logged for transparency.' },
  { emoji: '⏳', title: 'Minimal retention', desc: 'Delete your account and all of your data anytime.' },
  { emoji: '🚫', title: 'No selling your data', desc: 'We never sell your data. Trusted providers (cloud hosting, AI, email) process data only to deliver features — never for advertising.' },
  { emoji: '🙈', title: "We don't go looking", desc: "We have the technical ability to access stored data to keep the app running, but we never browse your private entries or use your information against you." },
];

const ACTIVITY_LABELS = {
  daily_tracker: 'Daily check-in',
  journal: 'Journal entry',
  study_read: 'Study session',
  coping_tool: 'Coping tool used',
  support_session: 'Support session',
  rating_given: 'Rated a tool',
  streak_complete: 'Streak milestone',
};

export default function PrivacySecurity({ user }) {
  const { data: logs = [] } = useQuery({
    queryKey: ['auditLogs', user?.email],
    queryFn: () => base44.entities.ActivityLog.filter({ created_by: user.email }, '-created_date', 20),
    enabled: !!user,
  });

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-6">
      <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="font-black text-foreground text-base">Privacy &amp; Security</h2>
          </div>

          {/* Commitments */}
          <div className="space-y-3 mb-5">
            {COMMITMENTS.map((c) => (
              <div key={c.title} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                  <WinEmoji emoji={c.emoji} size={20} />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-foreground text-sm">{c.title}</p>
                  <p className="text-xs text-muted-foreground">{c.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Full policy links */}
          <div className="border-t border-border pt-4 mb-4">
            <p className="text-xs text-muted-foreground">
              Read the full{' '}
              <Link to="/PrivacyPolicy" className="font-semibold text-primary underline underline-offset-2">Privacy Policy</Link>
              {' '}and{' '}
              <Link to="/TermsOfService" className="font-semibold text-primary underline underline-offset-2">Terms of Use</Link>.
            </p>
          </div>

          {/* Contact */}
          <div className="border-t border-border pt-4 mb-4">
            <p className="text-xs text-muted-foreground">
              Questions or worries? Email us at{' '}
              <a href={SUPPORT_MAILTO} className="font-semibold text-primary underline underline-offset-2">{SUPPORT_EMAIL}</a>.
            </p>
          </div>

          {/* Personal audit trail */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center gap-2 mb-2">
              <ScrollText className="w-4 h-4 text-primary" />
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Your audit trail</p>
            </div>
            {logs.length === 0 ? (
              <p className="text-xs text-muted-foreground">No activity logged yet.</p>
            ) : (
              <ul className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-hide">
                {logs.map((l) => (
                  <li key={l.id} className="flex items-center justify-between text-xs gap-2">
                    <span className="text-foreground truncate">{ACTIVITY_LABELS[l.activity_type] || l.activity_type}</span>
                    <span className="text-muted-foreground whitespace-nowrap">
                      {l.activity_date ? new Date(l.activity_date).toLocaleString() : new Date(l.created_date).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}