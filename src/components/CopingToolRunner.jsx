import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { lockSwipe } from '@/lib/swipeLock';
import CopingAnimation from '@/components/CopingAnimation';
import WritingPromptTool from '@/components/WritingPromptTool';
import WorryDump from '@/components/WorryDump';
import { base44 } from '@/api/base44Client';
import { addBiomeCurrency, CurrencyIcon } from '@/lib/biomeCurrency';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { triggerLeafReward } from '@/components/LeafRewardToast';

// Shared fullscreen modal that runs a coping tool the same way the Coping tab
// does: animated breathing/grounding/etc., optional writing prompt, step list,
// and an "I Did It" reward. Used by the School hub's De-Stress tab so its tools
// get the SAME interactive animations as the dedicated Coping page.
export default function CopingToolRunner({ tool, onClose, onComplete }) {
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
  });

  const finish = useMutation({
    mutationFn: async () => {
      if (!profile) return;
      await Promise.all([
        base44.entities.ActivityLog.create({ activity_type: 'coping_tool', points_earned: 10, reference_id: tool.id }),
        base44.entities.UserProfile.update(profile.id, {
          points: (profile.points || 0) + 15,
          balances: addBiomeCurrency(profile, 10).balances,
        }),
      ]);
    },
    onSuccess: () => {
      triggerLeafReward(10);
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      queryClient.invalidateQueries({ queryKey: ['activityLogs'] });
      onComplete?.();
      onClose();
    },
  });

  const isBreathing = tool ? ['box-breathing', '4-7-8-breathing', 'bhf-breathing'].includes(tool.id) : false;

  // While this tool modal is open, disable the swipe-to-change-tab gesture.
  useEffect(() => { if (tool) return lockSwipe(); }, [tool]);

  return (
    <AnimatePresence>
      {tool && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 z-[80] flex items-end justify-center p-0"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', bounce: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-card rounded-t-3xl shadow-2xl pb-8"
            style={{ maxHeight: '90vh', overflowY: 'auto' }}
          >
            <div className="bg-primary p-5 rounded-t-3xl sticky top-0 z-10">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-primary-foreground font-bold text-lg">{tool.title}</h2>
                  {tool.description && <p className="text-primary-foreground/80 text-sm mt-0.5">{tool.description}</p>}
                </div>
                <button onClick={onClose} className="text-primary-foreground/70 hover:text-primary-foreground ml-2">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mx-1 my-6 px-2">
              {tool.id && <CopingAnimation toolId={tool.id} />}
              {tool.id === 'worry-time' ? <WorryDump /> : <WritingPromptTool toolId={tool.id} />}
              {!isBreathing && tool.instructions && tool.instructions.length > 0 && (
                <div className="bg-muted rounded-lg p-3 mb-3">
                  <p className="text-xs font-semibold text-foreground mb-2">How to do it:</p>
                  <ol className="space-y-1">
                    {tool.instructions.map((instr, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex gap-2">
                        <span className="font-semibold text-primary">{i + 1}.</span>
                        <span>{instr}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <button
                onClick={() => finish.mutate()}
                disabled={finish.isPending}
                className="bg-primary text-primary-foreground my-6 pt-3 pr-12 pb-3 pl-12 text-sm font-bold rounded-xl w-full inline-flex items-center justify-center gap-1.5"
              >
                {finish.isPending ? 'Saving…' : <>✓ I Did It! +10 <CurrencyIcon profile={profile} className="w-4 h-4" /></>}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}