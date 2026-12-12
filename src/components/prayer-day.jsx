"use client";

import { useRef, useState } from "react";
import { CloudSun, House, Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { MosqueIcon } from "@/components/brand-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ErrorNote, Field, Loaded, ProgressRing } from "@/components/parts";
import { placeKey, PRAYERS, readPrayer, StateMark, STATES } from "@/components/prayer-states";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

export const PRAYER_ICONS = { FAJR: Sunrise, DHUHR: Sun, ASR: CloudSun, MAGHRIB: Sunset, ISHA: Moon };
const CHOICES = {
  mosqueJamaat: { kind: "ON_TIME", location: "MOSQUE", congregation: true },
  mosqueAlone: { kind: "ON_TIME", location: "MOSQUE", congregation: false },
  homePlace: { kind: "ON_TIME", location: "HOME", congregation: false },
  QAZA: { kind: "QAZA" },
};

/** Verified records, submissions still waiting, and any Qaza for one day. */
export async function loadDay(enrollmentId, date) {
  const [day, qazas] = await Promise.all([
    api.get(`/enrollments/${enrollmentId}/attendance?from=${date}&to=${date}`),
    api.get(`/enrollments/${enrollmentId}/qaza`),
  ]);
  return { ...day, qazas: qazas.filter((q) => q.originalDate === date) };
}

function Choices({ prayer, onPick, busy }) {
  const { t } = useText();
  return (
    <div role="group" aria-label={t(prayer)} className="grid w-full gap-2 sm:grid-cols-2">
      {Object.keys(CHOICES).map((key) => (
        <Button key={key} variant={key === "mosqueJamaat" ? "default" : "outline"} disabled={busy} onClick={() => onPick(CHOICES[key])}>
          {t(key)}
        </Button>
      ))}
    </div>
  );
}

function Place({ known }) {
  const { t } = useText();
  const Icon = known.location === "HOME" ? House : MosqueIcon;
  return (
    <span className="flex items-center gap-1.5">
      {known.kind !== "QAZA" && <Icon aria-hidden="true" className="size-4 shrink-0" />}{t(placeKey(known))}
    </span>
  );
}

/** Who recorded and who verified a prayer. Names come only to mentors and the Admin. */
export function Recorders({ submittedBy, verifiedBy }) {
  const { t } = useText();
  const isSame = submittedBy?._id && submittedBy._id === verifiedBy?._id;
  const lines = isSame
    ? [t("recordedBy", { name: submittedBy.name })]
    : [submittedBy?.name && t("recordedBy", { name: submittedBy.name }), verifiedBy?.name && t("verifiedBy", { name: verifiedBy.name })].filter(Boolean);
  if (lines.length === 0) return null;
  return <p className="text-sm leading-relaxed text-muted-foreground">{lines.join(" · ")}</p>;
}

function PrayerCard({ prayer, day, onPick, busy }) {
  const { t } = useText();
  const [open, setOpen] = useState(false);
  const { known, state } = readPrayer(prayer, day);
  const Icon = PRAYER_ICONS[prayer];
  return (
    <li className="grid gap-3 rounded-xl border bg-card p-3">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-info"><Icon aria-hidden="true" className="size-6" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-base leading-relaxed font-semibold">{t(prayer)}</p>
          <div className="flex flex-wrap items-center gap-x-2 text-sm leading-relaxed text-muted-foreground">
            {known && state !== "qazaDue" && <Place known={known} />}
            {known?.late && <Badge variant="outline">{t("late")}</Badge>}
            <span className={known && STATES[state].color}>{t(STATES[state].label)}</span>
          </div>
          {known && <Recorders submittedBy={known.submittedBy} verifiedBy={known.verifiedBy} />}
        </div>
        {!known && <Button variant="outline" aria-expanded={open} onClick={() => setOpen(!open)}>{t("record")}</Button>}
        <StateMark state={state} />
      </div>
      {!known && open && <Choices prayer={prayer} busy={busy} onPick={(choice) => onPick(choice, () => setOpen(false))} />}
    </li>
  );
}

function DayList({ day, save, reload }) {
  const action = useAction();
  async function pick(prayer, choice, done) {
    if (await action.run(() => save(prayer, choice))) done();
    reload();
  }
  return (
    <>
      <ul className="grid gap-2">
        {PRAYERS.map((p) => (
          <PrayerCard key={p} prayer={p} day={day} busy={action.busy} onPick={(choice, done) => pick(p, choice, done)} />
        ))}
      </ul>
      <ErrorNote error={action.error} />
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

/** One day's five prayers for a campaign participant. `isSummary` shows the latest day alone, with its total. */
export function CampaignDay({ enrollmentId, today, cycle, isSummary = false, onSaved }) {
  const last = today < cycle.endDate ? today : cycle.endDate;
  const [date, setDate] = useState(last);
  const day = useLoad(`${enrollmentId}|${date}`, () => loadDay(enrollmentId, date));
  // Trying again after a lost answer repeats the same key, so the server knows it is the same record.
  const keys = useRef(new Map());
  async function save(prayer, choice) {
    const name = JSON.stringify([date, prayer, choice]);
    if (!keys.current.has(name)) keys.current.set(name, crypto.randomUUID());
    await api.post(`/enrollments/${enrollmentId}/attendance`, { ...choice, date, prayer, requestKey: keys.current.get(name) });
    keys.current.delete(name);
  }
  return (
    <>
      {!isSummary && <DatePicker date={date} setDate={setDate} min={cycle.startDate} max={last} today={today} />}
      <Loaded from={day}>{(d) => (
        <>
          {isSummary && <DaySummary date={date} isToday={date === today} day={d} />}
          <DayList key={date} day={d} save={save} reload={() => { day.reload(); onSaved?.(); }} />
        </>
      )}</Loaded>
    </>
  );
}

