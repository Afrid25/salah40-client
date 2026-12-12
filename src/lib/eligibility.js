// A preview only. The server's AGE_POLICY decides; this mirrors its campaign row so a mentor
// sees the answer while typing. Age counts on the cycle's first day, as the server counts it.
const CAMPAIGN_AGES = { min: 7, max: 15 };
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Whole years on `onDate`. Both are YYYY-MM-DD. */
export function ageOn(birthDate, onDate) {
  const [by, bm, bd] = birthDate.split("-").map(Number);
  const [y, m, d] = onDate.split("-").map(Number);
  const hadBirthday = m > bm || (m === bm && d >= bd);
  return y - by - (hadBirthday ? 0 : 1);
}

/** A real calendar day, not after `latest`. */
export function isValidBirthDate(birthDate, latest) {
  if (!DATE.test(birthDate ?? "")) return false;
  const parsed = new Date(`${birthDate}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(birthDate) && birthDate <= latest;
}

/** { age, isEligible } for a valid birth date, otherwise null. */
export function campaignAge(birthDate, cycleStart, today) {
  if (!isValidBirthDate(birthDate, today)) return null;
  const age = ageOn(birthDate, cycleStart);
  return { age, isEligible: age >= CAMPAIGN_AGES.min && age <= CAMPAIGN_AGES.max };
}
