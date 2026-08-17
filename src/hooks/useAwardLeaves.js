import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { addBiomeCurrency, getBiomeBalance } from '@/lib/biomeCurrency';
import { triggerLeafReward } from '@/components/LeafRewardToast';

// Shared helper that adds biome currency to the current user's profile and
// fires the global leaf-reward toast. Reused across the School tab so every
// meaningful action can reward the same way without duplicating the logic.
export default function useAwardLeaves() {
  const queryClient = useQueryClient();
  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me(), retry: false });
  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      if (!user) return null;
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
    enabled: !!user,
  });

  const award = useMutation({
    mutationFn: async (amount) => {
      if (!profile) return null;
      const prev = getBiomeBalance(profile);
      await base44.entities.UserProfile.update(profile.id, { balances: addBiomeCurrency(profile, amount).balances });
      return { amount, prev };
    },
    onSuccess: (res) => {
      if (!res) return;
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      triggerLeafReward(res.amount, res.prev);
    },
  });

  return { awardLeaves: (amount) => award.mutate(amount) };
}