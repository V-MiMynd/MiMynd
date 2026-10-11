// Seasonal break-challenge rewards: each badge unlocks the exclusive Paradise
// biome and its starter avatar (a real, named avatar in that biome's shop
// grid). Paradise is not purchasable — only obtainable by finishing a break
// challenge. backfillSeasonalUpdates grants any missing avatar/biome for a
// seasonal badge the profile already holds, so players who earned a badge
// before its biome + avatar were part of the reward get made whole without
// having to re-complete the challenge.
export const SEASONAL_REWARDS = [
  { badge: 'winter_warrior', avatar: 'paradise__Palmtree', biome: 'paradise' },
  { badge: 'fall_explorer', avatar: 'paradise__Palmtree', biome: 'paradise' },
  { badge: 'break_champion', avatar: 'paradise__Palmtree', biome: 'paradise' },
  { badge: 'spring_bloomer', avatar: 'paradise__Palmtree', biome: 'paradise' },
];

export function backfillSeasonalUpdates(profile) {
  if (!profile) return null;
  const badges = profile.unlocked_badges || [];
  const unlocked_avatars = [...(profile.unlocked_avatars || ['🌱'])];
  const unlocked_themes = [...(profile.unlocked_themes || ['default'])];
  let changed = false;
  for (const r of SEASONAL_REWARDS) {
    if (!badges.includes(r.badge)) continue;
    if (!unlocked_avatars.includes(r.avatar)) { unlocked_avatars.push(r.avatar); changed = true; }
    if (r.biome && !unlocked_themes.includes(r.biome)) { unlocked_themes.push(r.biome); changed = true; }
  }
  return changed ? { unlocked_avatars, unlocked_themes } : null;
}