import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import NotMedicalAdvice from '@/components/NotMedicalAdvice';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Phone, MessageSquare, LifeBuoy, AlertTriangle, Heart, ArrowRight, ExternalLink, Users } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { HOTLINES } from '@/lib/crisisLines';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { isYoungerProfile } from '@/lib/age';

const QUICK_TOOLS = [
  { id: 'box-breathing', label: 'Box Breathing', emoji: '🌬️' },
  { id: '5-4-3-2-1-grounding', label: '5-4-3-2-1 Grounding', emoji: '🧠' },
  { id: 'progressive-relaxation', label: 'Muscle Relaxation', emoji: '💪' },
];

export default function CrisisSupport() {
  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const u = await base44.auth.me();
      const rows = await base44.entities.UserProfile.filter({ created_by: u.email });
      return rows[0] || null;
    },
    retry: false,
  });
  const isYounger = isYoungerProfile(profile);

  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-24">

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <LifeBuoy className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-black text-foreground">Crisis Support</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            If you're in immediate danger, call{' '}
            <a href="tel:911" className="font-bold text-primary">911</a>. You are not alone.
          </p>
          <p className="text-[11px] text-muted-foreground mt-2">
            On a computer? Any line with an online chat opens right here, and long numbers like 1-800-662-4357
            can be called through a free browser service — tap the line and we'll show you how. 911, 988 and text
            codes can't be dialled from a computer: for those, use a phone or the chat.
          </p>
        </motion.div>

        <NotMedicalAdvice className="mb-4" />

        {/* Immediate Emergency */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Card className="border-0 bg-primary text-primary-foreground shadow-lg">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5" />
                <h2 className="font-bold">In danger right now?</h2>
              </div>
              <p className="text-primary-foreground/90 text-sm mb-3">If you or someone else is in immediate physical danger, call emergency services now.</p>
              <a href="tel:911" className="flex items-center justify-center gap-2 bg-primary-foreground text-primary rounded-xl p-3 font-bold hover:opacity-90 transition-opacity">
                <Phone className="w-5 h-5" /> Call 911 now
              </a>
              <p className="text-primary-foreground/80 text-xs mt-2.5 text-center">
                911 works from any phone — even one with no plan or SIM card. A computer has no dialer, so if there's
                no phone near you, ask someone nearby to call for you.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Hotlines */}
        <h2 className="text-sm font-bold text-muted-foreground mb-2 flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> Crisis hotlines &amp; text lines</h2>
        <div className="grid gap-2 mb-6">
          {HOTLINES.map((h, i) => (
            <motion.div key={h.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
              <Card className="border border-border bg-card shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <WinEmoji emoji={h.emoji} size={26} className="flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">{h.name}</p>
                      <p className="text-xs text-muted-foreground">{h.purpose}</p>
                      <p className="text-xs text-muted-foreground/80 mb-2">{h.detail}</p>
                      <div className="flex gap-2 flex-wrap">
                        {h.telHref && (
                          <a href={h.telHref} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity">
                            <Phone className="w-3 h-3" /> Call
                          </a>
                        )}
                        {h.textHref && (
                          <a href={h.textHref} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-muted text-muted-foreground text-xs font-semibold hover:bg-muted/80 transition-colors">
                            <MessageSquare className="w-3 h-3" /> Text
                          </a>
                        )}
                        {h.web && (
                          <a href={h.web} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-primary/40 text-primary text-xs font-semibold hover:bg-primary/10 transition-colors">
                            <ExternalLink className="w-3 h-3" /> {h.webLabel || 'Chat online'}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick coping */}
        <h2 className="text-sm font-bold text-muted-foreground mb-2 flex items-center gap-2"><Heart className="w-4 h-4 text-primary" /> Quick coping tools</h2>
        <div className="grid grid-cols-3 gap-2 mb-6">
          {QUICK_TOOLS.map(t => (
            <Link key={t.id} to={`${createPageUrl('CopingMechanisms')}?tool=${t.id}`} className="flex flex-col items-center gap-1 p-3 bg-card border border-border rounded-xl text-center hover:border-primary/30 hover:bg-primary/5 transition-colors">
              <WinEmoji emoji={t.emoji} size={26} />
              <span className="text-xs font-semibold text-foreground leading-tight">{t.label}</span>
            </Link>
          ))}
        </div>

        {/* Talk to someone. The younger path never points at the anonymous peer
            chat, so under-13 users get the trusted-adult nudge instead. */}
        {isYounger ? (
          <div className="rounded-xl border border-border bg-muted/40 p-4 mb-6">
            <p className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" /> Tell a grown-up you trust
            </p>
            <p className="text-xs text-muted-foreground mt-1.5">
              Saying it out loud helps — a parent, carer, or someone at school. The numbers above are there any
              hour if you need someone right now.
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-sm font-bold text-muted-foreground mb-2 flex items-center gap-2"><MessageSquare className="w-4 h-4 text-primary" /> Talk to someone</h2>
            <Link to={createPageUrl('Support')} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl hover:bg-muted/50 transition-colors mb-6">
              <div>
                <p className="text-sm font-semibold text-foreground">Support &amp; resources</p>
                <p className="text-xs text-muted-foreground">More ways to reach out — school counselor, therapists, apps.</p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            </Link>
          </>
        )}

        {/* Affirmation */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground italic leading-relaxed">
              "You don't have to be strong right now. You just have to be here. Reach out — people want to help."
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}