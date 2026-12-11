// Campaign days are YYYY-MM-DD text, read as UTC so no time zone can shift them.
const DAY_MS = 86_400_000;
const toMs = (date) => Date.parse(`${date}T00:00:00Z`);

export const addDays = (date, n) => new Date(toMs(date) + n * DAY_MS).toISOString().slice(0, 10);
const daysBetween = (from, to) => Math.round((toMs(to) - toMs(from)) / DAY_MS);

/** Which day of a cycle it is, from 0 before it starts to its full length after it ends. */
export function cycleDay({ startDate, endDate }, today) {
  const total = daysBetween(startDate, endDate) + 1;
  return { day: Math.min(Math.max(daysBetween(startDate, today) + 1, 0), total), total };
}
