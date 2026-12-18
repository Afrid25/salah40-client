import { formatBnDate, formatBnShortDate, toBnDigits } from "@/lib/bangla";

export const ROWS_PER_PAGE = 25;
export const ANONYMOUS_NAME = "একজন শুভাকাঙ্ক্ষী";
export const FUNDS = ["TABARRUK", "PRIZE"];

const TITLES = { TABARRUK: "দৈনিক তাবারুক তহবিল", PRIZE: "৪০ দিনের পুরস্কার তহবিল", BOTH: "তহবিল হিসাব" };

/** The banner words for the chosen fund, or for both. */
export const reportTitle = (fund) => TITLES[fund] ?? TITLES.BOTH;

/** "৫০০ টাকা", the words a cash gift gets when no description is given. */
export const takaWords = (amount) => `${toBnDigits(amount)} টাকা`;

/** "৳৫০০", in Bangla digits. */
export const bnTaka = (amount) => `৳${toBnDigits(amount)}`;

/** One row of the report table from a gift the server sent: no taka column, so cash with no note says its amount. */
export function reportRow(entry) {
  return {
    date: entry.date ? formatBnShortDate(entry.date) : "—",
    name: entry.isAnonymous ? ANONYMOUS_NAME : entry.donorName || "—",
    description: entry.note || (entry.amount ? takaWords(entry.amount) : "—"),
  };
}

/** The "from – to" line, or null when nothing was limited. */
export function rangeLine({ from, to }) {
  if (from && to) return `তারিখ: ${formatBnDate(from)} – ${formatBnDate(to)}`;
  if (from) return `তারিখ: ${formatBnDate(from)} থেকে`;
  if (to) return `তারিখ: ${formatBnDate(to)} পর্যন্ত`;
  return null;
}

/** Splits rows into pages of at most `size`; always at least one page, so an empty report still has its frame. */
export function paginate(rows, size = ROWS_PER_PAGE) {
  const pages = [];
  for (let i = 0; i < rows.length; i += size) pages.push(rows.slice(i, i + size));
  return pages.length ? pages : [[]];
}

/** The total lines under the table: cash in, and the spending and what is left if any was spent. */
export function totalLines({ cashIn, cashOut, balance }) {
  return [`মোট টাকা: ${bnTaka(cashIn)}`, ...(cashOut > 0 ? [`মোট খরচ: ${bnTaka(cashOut)}`, `অবশিষ্ট: ${bnTaka(balance)}`] : [])];
}

/** The query for the server's report endpoint. */
export function reportQuery({ fund, from, to, isUndatedIncluded }) {
  const query = new URLSearchParams();
  if (fund !== "BOTH") query.set("fund", fund);
  if (from) query.set("from", from);
  if (to) query.set("to", to);
  if (!isUndatedIncluded) query.set("includeUndated", "false");
  return query.toString();
}
