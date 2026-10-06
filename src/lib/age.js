// Works a person's age group out of one number: the year they were born.
//
// This exists so the age gate never has to ask for anything private — no name,
// no full date of birth, no photo, no ID or documents — while still refusing to
// let someone simply pick the age group they'd prefer. The year is asked once,
// the group is derived from it, and the same number keeps producing the same
// group as the person gets older.

export const MIN_AGE = 13;

// The younger path: 12 and under. They get into MiMynd, but only the smaller,
// safer side of it (see src/lib/youngerPath.js).
export const YOUNGER_BAND = 'under-13';

const THIS_YEAR = new Date().getFullYear();
const OLDEST_AGE = 120;

export const AGE_GROUP_LABEL = {
  [YOUNGER_BAND]: 'Under 13',
  '13-15': '13–15',
  '16-17': '16–17',
  '18+': '18 and over',
};

// Age from a birth year, counting whole years — exact except in the days between
// New Year and the person's birthday.
export function ageFromYear(value) {
  const year = Number(value);
  if (!Number.isInteger(year)) return null;
  const age = THIS_YEAR - year;
  if (age < 0 || age > OLDEST_AGE) return null;
  return age;
}

// → { age, band } where band is the younger path for anyone under MIN_AGE, or
// null entirely when the year isn't a usable one.
export function ageGroupFromYear(value) {
  const age = ageFromYear(value);
  if (age === null) return null;
  if (age < MIN_AGE) return { age, band: YOUNGER_BAND };
  if (age <= 15) return { age, band: '13-15' };
  if (age <= 17) return { age, band: '16-17' };
  return { age, band: '18+' };
}

// Is this profile on the younger path? The kept birth year decides it, so a
// user who has a birthday and turns 13 moves onto the full app on their own,
// without having to visit the age gate again. Profiles saved before the younger
// path existed fall back to the stored group.
export function isYoungerProfile(profile) {
  if (!profile) return false;
  const age = ageFromYear(profile.age_declared_year);
  if (age !== null) return age < MIN_AGE;
  return profile.age_range === YOUNGER_BAND;
}