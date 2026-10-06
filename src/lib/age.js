// Works a person's age group out of one number: the year they were born.
//
// This exists so the age gate never has to ask for anything private — no name,
// no full date of birth, no photo, no ID or documents — while still refusing to
// let someone simply pick the age group they'd prefer. The year is asked once,
// the group is derived from it, and the same number keeps producing the same
// group as the person gets older.

export const MIN_AGE = 13;

const THIS_YEAR = new Date().getFullYear();
const OLDEST_AGE = 120;

export const AGE_GROUP_LABEL = {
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

// → { age, band } where band is null when the person is under MIN_AGE, or null
// entirely when the year isn't a usable one.
export function ageGroupFromYear(value) {
  const age = ageFromYear(value);
  if (age === null) return null;
  if (age < MIN_AGE) return { age, band: null };
  if (age <= 15) return { age, band: '13-15' };
  if (age <= 17) return { age, band: '16-17' };
  return { age, band: '18+' };
}