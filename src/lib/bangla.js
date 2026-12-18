const DIGITS = "০১২৩৪৫৬৭৮৯";
const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

/** Every digit of `value` in Bangla: 12 → ১২. */
export const toBnDigits = (value) => String(value).replace(/\d/g, (d) => DIGITS[d]);

/** "2026-12-01" → "০১ ডিসেম্বর ২০২৬". */
export function formatBnDate(iso) {
  const [year, month, day] = iso.split("-");
  return `${toBnDigits(day)} ${MONTHS[Number(month) - 1]} ${toBnDigits(year)}`;
}

export const formatBnRange = (startDate, endDate) => `${formatBnDate(startDate)} – ${formatBnDate(endDate)}`;

const SHORT_MONTHS = ["জানু.", "ফেব্রু.", "মার্চ", "এপ্রি.", "মে", "জুন", "জুলাই", "আগ.", "সেপ্টে.", "অক্টো.", "নভে.", "ডিসে."];

/** "2026-12-05" → "০৫ ডিসে.". */
export function formatBnShortDate(iso) {
  const [, month, day] = iso.split("-");
  return `${toBnDigits(day)} ${SHORT_MONTHS[Number(month) - 1]}`;
}
