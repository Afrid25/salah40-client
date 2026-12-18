// Campaign days are YYYY-MM-DD text, read as UTC so no time zone can shift them.
export const DAY_MS = 86_400_000;
const toMs = (date) => Date.parse(`${date}T00:00:00Z`);

export const addDays = (date, n) => new Date(toMs(date) + n * DAY_MS).toISOString().slice(0, 10);
const daysBetween = (from, to) => Math.round((toMs(to) - toMs(from)) / DAY_MS);

/** Which day of a cycle it is, from 0 before it starts to its full length after it ends. */
export function cycleDay({ startDate, endDate }, today) {
  const total = daysBetween(startDate, endDate) + 1;
  return { day: Math.min(Math.max(daysBetween(startDate, today) + 1, 0), total), total };
}

/** "3 days ago" or "৩ দিন আগে", from a timestamp. Never in the future, so a fast phone clock cannot show "in 2 minutes". */
export function timeAgo(lang, iso, nowMs) {
  const seconds = Math.max(0, Math.round((nowMs - Date.parse(iso)) / 1000));
  const format = new Intl.RelativeTimeFormat(lang === "bn" ? "bn-BD-u-nu-beng" : "en", { numeric: "auto" });
  if (seconds < 60) return format.format(0, "second");
  if (seconds < 3600) return format.format(-Math.floor(seconds / 60), "minute");
  if (seconds < DAY_MS / 1000) return format.format(-Math.floor(seconds / 3600), "hour");
  return format.format(-Math.floor(seconds / (DAY_MS / 1000)), "day");
}
