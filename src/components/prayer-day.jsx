"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ErrorNote, Field, Loaded } from "@/components/parts";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

export const PRAYERS = ["FAJR", "DHUHR", "ASR", "MAGHRIB", "ISHA"];
const CHOICES = {
  mosqueJamaat: { kind: "ON_TIME", location: "MOSQUE", congregation: true },
  mosqueAlone: { kind: "ON_TIME", location: "MOSQUE", congregation: false },
  homePlace: { kind: "ON_TIME", location: "HOME", congregation: false },
  QAZA: { kind: "QAZA" },
};

function label(t, p) {
  if (p.kind === "QAZA") return t("QAZA");
  if (p.location === "HOME") return t("homePlace");
  return t(p.congregation ? "mosqueJamaat" : "mosqueAlone");
}

function Choices({ prayer, choices, onPick, busy }) {
  const { t } = useText();
  return (
    <div role="group" aria-label={t(prayer)} className="grid w-full gap-2 sm:grid-cols-2">
      {choices.map((key) => (
        <Button key={key} variant={key === "mosqueJamaat" ? "default" : "outline"} disabled={busy} onClick={() => onPick(CHOICES[key])}>
          {t(key)}
        </Button>
      ))}
    </div>
  );
}

function PrayerRow({ prayer, saved, pending, choices, onPick, busy }) {
  const { t } = useText();
  const [open, setOpen] = useState(false);
  const known = saved ?? pending;
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-3">
      <span className="text-lg font-medium leading-relaxed">{t(prayer)}</span>
      {known ? (
        <span className="flex flex-wrap items-center gap-2">
          <span className="leading-relaxed">{label(t, known)}</span>
          {saved?.late && <Badge variant="outline">{t("late")}</Badge>}
          {"verification" in known || pending ? <Badge variant={pending ? "secondary" : "default"}>{t(pending ? "waiting" : "verified")}</Badge> : null}
        </span>
      ) : (
        <span className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{t("notReported")}</span>
          <Button variant="outline" aria-expanded={open} onClick={() => setOpen(!open)}>{t("record")}</Button>
        </span>
      )}
      {!known && open && <Choices prayer={prayer} choices={choices} busy={busy} onPick={(c) => onPick(c, () => setOpen(false))} />}
    </li>
  );
}

function DayList({ day, choices, save, reload }) {
  const action = useAction();
  async function pick(prayer, choice, done) {
    if (await action.run(() => save(prayer, choice))) done();
    reload();
  }
  const find = (list, prayer) => list.find((r) => r.prayer === prayer);
  return (
    <>
      <ul className="divide-y">
        {PRAYERS.map((p) => (
          <PrayerRow key={p} prayer={p} saved={find(day.records, p)} pending={find(day.pending, p)} choices={choices} busy={action.busy}
            onPick={(choice, done) => pick(p, choice, done)} />
        ))}
      </ul>
      <ErrorNote error={action.error} />
    </>
  );
}

function DatePicker({ date, setDate, min, max }) {
  const { t, day } = useText();
  return (
    <div className="grid gap-1">
      <Field label={t("date")} type="date" value={date} min={min} max={max} onChange={(e) => e.target.value && setDate(e.target.value)} />
      <p className="text-sm text-muted-foreground">{day(date)}</p>
    </div>
  );
}

const withVerified = (list) => list.map((r) => ({ ...r, verification: "VERIFIED" }));

/** One day's five prayers for a campaign participant. `isLatestOnly` hides the choice of another day. */
export function CampaignDay({ enrollmentId, today, cycle, isLatestOnly = false, onSaved }) {
  const last = today < cycle.endDate ? today : cycle.endDate;
  const [date, setDate] = useState(last);
  const { day: showDay } = useText();
  const day = useLoad(`${enrollmentId}|${date}`, async () => {
    const d = await api.get(`/enrollments/${enrollmentId}/attendance?from=${date}&to=${date}`);
    return { ...d, records: withVerified(d.records) };
  });
  const save = (prayer, choice) => api.post(`/enrollments/${enrollmentId}/attendance`, { ...choice, date, prayer, requestKey: crypto.randomUUID() });
  return (
    <>
      {isLatestOnly
        ? <p className="leading-relaxed text-muted-foreground">{showDay(date)}</p>
        : <DatePicker date={date} setDate={setDate} min={cycle.startDate} max={last} />}
      <Loaded from={day}>
        {(d) => <DayList key={date} day={d} choices={Object.keys(CHOICES)} save={save} reload={() => { day.reload(); onSaved?.(); }} />}
      </Loaded>
    </>
  );
}

/** One day's five prayers for a personal tracker. */
export function PersonalDay({ data, reload }) {
  const [date, setDate] = useState(data.today);
  const save = (prayer, { location, congregation }) => api.put("/tracker/prayers", { date, prayer, location, congregation });
  return (
    <>
      <DatePicker date={date} setDate={setDate} max={data.today} />
      <DayList key={date} day={{ records: data.prayers.filter((p) => p.date === date), pending: [] }} save={save} reload={reload}
        choices={["mosqueJamaat", "mosqueAlone", "homePlace"]} />
    </>
  );
}
