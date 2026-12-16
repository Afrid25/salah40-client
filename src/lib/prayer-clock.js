"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useLoad } from "@/lib/hooks";

/** The server lets a prayer be recorded from this long before it starts. */
const TOLERANCE_MS = 2 * 60_000;
const MINUTE_MS = 60_000;
const KEY = { FAJR: "fajr", DHUHR: "dhuhr", ASR: "asr", MAGHRIB: "maghrib", ISHA: "isha" };
/** When each prayer's time ends, for showing which one is now. Isha runs to the end of the day. */
const ENDS_AT = { FAJR: "sunrise", DHUHR: "asr", ASR: "maghrib", MAGHRIB: "isha", ISHA: null };

/**
 * Whether a prayer can be recorded yet, and whether its time is now. Without the times (they could not
 * be loaded) nothing is shown as locked: the server still refuses a prayer that has not started.
 */
export function slotOf({ prayer, date, today, times, now }) {
  if (!times || date < today) return { isLocked: false, isCurrent: false };
  const startsAt = times[KEY[prayer]];
  if (date > today) return { isLocked: true, isCurrent: false, startsAt };
  const start = Date.parse(times.at[KEY[prayer]]);
  const end = ENDS_AT[prayer] ? Date.parse(times.at[ENDS_AT[prayer]]) : Infinity;
  return { isLocked: now < start - TOLERANCE_MS, isCurrent: now >= start && now < end, startsAt };
}

const PRAYER_ORDER = Object.keys(KEY);

/** Today's date on the mosque's clock. */
export const dhakaToday = (now) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(now);

/**
 * The waqt now: today's latest prayer whose start has passed, until the next one starts (Fajr until Dhuhr,
 * Isha until midnight, when today changes). Before Fajr there is none, and `next` is Fajr.
 */
export function waqtNow({ date, today, times, now }) {
  if (!times || date !== today) return { current: null, next: null };
  const started = PRAYER_ORDER.filter((prayer) => Date.parse(times.at[KEY[prayer]]) <= now);
  const current = started.at(-1) ?? null;
  const next = PRAYER_ORDER[started.length];
  return { current, next: next ? { prayer: next, startsAt: times[KEY[next]] } : null };
}

/** The time now, updated every minute, so a prayer unlocks when it starts without a reload. */
export function useMinute() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), MINUTE_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** The day's start times on the mosque's clock, or null if they could not be loaded. */
export function usePrayerTimes(date) {
  return useLoad(`prayer-times|${date}`, () => api.get(`/prayer-times?date=${date}`).catch(() => null)).data;
}
