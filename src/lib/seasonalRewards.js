// Seasonal break-challenge rewards: each badge unlocks a biome and that
// biome's starter avatar (a real, named avatar that appears in that biome's
// shop grid). backfillSeasonalUpdates grants any missing avatar/biome for a
// seasonal badge the profile already holds, so players who earned a badge
// before its biome + avatar were part of the reward get made whole without
// having to re-complete the challenge.
export const SEASONAL_REWARDS = [
  { badge: 'winter_warrior', avatar: 'arctic__Snowflake', biome: 'arctic' },
  { badge: 'fall_explorer', avatar: 'autumn__Leaf', biome: 'autumn' },
  { badge: 'break_champion', avatar: 'ocean__Waves', biome: 'ocean' },
  { badge: 'spring_bloomer', avatar: 'cherry__Flower2', biome: 'cherry' },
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