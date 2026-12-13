"use client";

import { useState } from "react";
import { House, Lock } from "lucide-react";
import { MosqueIcon } from "@/components/brand-icons";
import { ErrorNote } from "@/components/parts";
import { placeKey, PRAYER_ICONS, readPrayer, StateMark, STATES } from "@/components/prayer-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAction, useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const CHOICES = {
  mosqueJamaat: { kind: "ON_TIME", location: "MOSQUE", congregation: true },
  mosqueAlone: { kind: "ON_TIME", location: "MOSQUE", congregation: false },
  homePlace: { kind: "ON_TIME", location: "HOME", congregation: false },
  QAZA: { kind: "QAZA" },
};

const cardLook = ({ isLocked, isCurrent }) => cn(
  "grid gap-3 rounded-xl border bg-card p-3",
  isLocked && "border-dashed bg-muted/40 opacity-70",
  isCurrent && "border-info/60 bg-info/5 ring-1 ring-info/30",
);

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

/** Locked until the prayer starts: it says when, and cannot be pressed. */
function RecordButton({ slot, open, toggle }) {
  const { t, clock } = useText();
  if (!slot.isLocked) return <Button variant="outline" aria-expanded={open} onClick={toggle}>{t("record")}</Button>;
  return (
    <Button variant="outline" aria-disabled="true" className="pointer-events-none gap-1.5 text-muted-foreground" tabIndex={-1}>
      <Lock aria-hidden="true" className="size-4" />{t("startsAt", { time: clock(slot.startsAt) })}
    </Button>
  );
}

/** One prayer of the day. `save` stores a choice and resolves to what the server said; `reload` fetches the day again. */
export function PrayerCard({ prayer, day, slot, save, onSaved, reload }) {
  const { t } = useText();
  const action = useAction();
  const [open, setOpen] = useState(false);
  const { known, state } = readPrayer(prayer, day);
  const Icon = PRAYER_ICONS[prayer];
  const canRecord = !known && !slot.isLocked;
  async function pick(choice) {
    let saved;
    if (!await action.run(async () => { saved = await save(prayer, choice); })) return reload(); // it may be taken by now
    setOpen(false);
    return onSaved(prayer, choice, saved);
  }
  return (
    <li className={cardLook(slot)} aria-current={slot.isCurrent ? "time" : undefined}>
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-info"><Icon aria-hidden="true" className="size-6" /></span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-base leading-relaxed font-semibold">
            {t(prayer)}{slot.isCurrent && <Badge className="bg-info text-white">{t("ongoing")}</Badge>}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 text-sm leading-relaxed text-muted-foreground">
            {known && state !== "qazaDue" && <Place known={known} />}
            {known?.late && <Badge variant="outline">{t("late")}</Badge>}
            <span className={known && STATES[state].color}>{t(STATES[state].label)}</span>
          </div>
          {known && <Recorders submittedBy={known.submittedBy} verifiedBy={known.verifiedBy} />}
        </div>
        {!known && <RecordButton slot={slot} open={open} toggle={() => setOpen(!open)} />}
        <StateMark state={state} />
      </div>
      {canRecord && open && <Choices prayer={prayer} busy={action.busy} onPick={pick} />}
      <ErrorNote error={action.error} />
    </li>
  );
}
