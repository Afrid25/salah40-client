"use client";

import { useRef, useState } from "react";
import { Celebration } from "@/components/celebration";
import { Field, Loaded, ProgressRing } from "@/components/parts";
import { PrayerCard } from "@/components/prayer-card";
import { PRAYERS, readPrayer } from "@/components/prayer-states";
import { api } from "@/lib/api";
import { enqueue, isUnreached } from "@/lib/offline-queue";
import { slotOf, useMinute, usePrayerTimes } from "@/lib/prayer-clock";
import { useLoad, useText } from "@/lib/hooks";

/** Verified records, submissions still waiting, and any Qaza for one day. */
export async function loadDay(enrollmentId, date) {
  const [day, qazas] = await Promise.all([
    api.get(`/enrollments/${enrollmentId}/attendance?from=${date}&to=${date}`),
    api.get(`/enrollments/${enrollmentId}/qaza`),
  ]);
  return { ...day, qazas: qazas.filter((q) => q.originalDate === date) };
}

/** Whether this save makes all five of the day's prayers at the mosque, counting ones still waiting. */
function completesMosqueDay(day, prayer, choice) {
  if (choice.kind !== "ON_TIME" || choice.location !== "MOSQUE") return false;
  return PRAYERS.every((p) => {
    if (p === prayer) return true;
    const { known } = readPrayer(p, day);
    return known?.kind === "ON_TIME" && known.location === "MOSQUE";
  });
}

function DayList({ day, date, today, name, save, reload }) {
  const times = usePrayerTimes(date);
  const now = useMinute();
  const [saved, setSaved] = useState(null);
  function celebrate(prayer, choice, result) {
    reload();
    if (choice.kind === "QAZA" || result.isQueued) return;
    setSaved({ name, prayer, location: choice.location, isVerified: result.status === "ACCEPTED", isAllFiveMosque: completesMosqueDay(day, prayer, choice) });
  }
  return (
    <>
      <ul className="grid gap-2">
        {PRAYERS.map((p) => (
          <PrayerCard key={p} prayer={p} day={day} slot={slotOf({ prayer: p, date, today, times, now })} save={save} onSaved={celebrate} reload={reload} />
        ))}
      </ul>
      {saved && <Celebration saved={saved} close={() => setSaved(null)} />}
    </>
  );
}

/** The server marks anything for an earlier day as late, so it says so before saving. */
function DatePicker({ date, setDate, min, max, today }) {
  const { t, day } = useText();
  return (
    <div className="grid gap-1">
      <Field label={t("date")} type="date" value={date} min={min} max={max} onChange={(e) => e.target.value && setDate(e.target.value)} />
      <p className="text-sm text-muted-foreground">{day(date)}</p>
      {date < today && <p className="text-sm leading-relaxed text-late">{t("lateNote")}</p>}
    </div>
  );
}

function DaySummary({ date, isToday, day }) {
  const { t, num, day: showDay } = useText();
  const states = PRAYERS.map((p) => readPrayer(p, day).state);
  const verified = states.filter((s) => s === "verified").length;
  const waiting = states.filter((s) => s === "waiting").length;
  return (
    <div className="flex items-center gap-4">
      <ProgressRing value={verified} max={PRAYERS.length} label={t("verifiedOf", { n: verified, total: PRAYERS.length })} className="size-24">
        <span className="text-2xl font-bold">{num(verified)}/{num(PRAYERS.length)}</span>
      </ProgressRing>
      <div>
        <h2 className="text-lg leading-relaxed font-semibold">{t(isToday ? "todayProgress" : "dayProgress")}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{showDay(date)}</p>
        {waiting > 0 && <p className="text-sm leading-relaxed text-late">{t("waitingCount", { n: waiting })}</p>}
      </div>
    </div>
  );
}

/**
 * One day's five prayers for a campaign participant. `isSummary` shows the latest day alone, with its total.
 * `name` is shown when a prayer is saved.
 */
export function CampaignDay({ enrollmentId, today, cycle, name, isSummary = false, canQueue = false, onSaved }) {
  const last = today < cycle.endDate ? today : cycle.endDate;
  const [date, setDate] = useState(last);
  const day = useLoad(`${enrollmentId}|${date}`, () => loadDay(enrollmentId, date));
  // Trying again after a lost answer repeats the same key, so the server knows it is the same record.
  const keys = useRef(new Map());
  async function save(prayer, choice) {
    const id = JSON.stringify([date, prayer, choice]);
    if (!keys.current.has(id)) keys.current.set(id, crypto.randomUUID());
    const requestKey = keys.current.get(id);
    try {
      const result = await api.post(`/enrollments/${enrollmentId}/attendance`, { ...choice, date, prayer, requestKey }, { retry: true });
      keys.current.delete(id);
      return result;
    } catch (error) {
      // A mentor's record the network could not carry waits on the phone and is sent later, once.
      if (!canQueue || !isUnreached(error)) throw error;
      await enqueue({ key: requestKey, enrollmentId, name, date, prayer, ...choice });
      keys.current.delete(id);
      return { status: "QUEUED", isQueued: true };
    }
  }
  return (
    <>
      {!isSummary && <DatePicker date={date} setDate={setDate} min={cycle.startDate} max={last} today={today} />}
      <Loaded from={day}>{(d) => (
        <>
          {isSummary && <DaySummary date={date} isToday={date === today} day={d} />}
          <DayList key={date} day={d} date={date} today={today} name={name} save={save} reload={() => { day.reload(); onSaved?.(); }} />
        </>
      )}</Loaded>
    </>
  );
}
