"use client";

import { Circle, CircleCheck, Clock3, CloudSun, Moon, RotateCcw, Sun, Sunrise, Sunset } from "lucide-react";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export const PRAYERS = ["FAJR", "DHUHR", "ASR", "MAGHRIB", "ISHA"];
export const PRAYER_ICONS = { FAJR: Sunrise, DHUHR: Sun, ASR: CloudSun, MAGHRIB: Sunset, ISHA: Moon };

// Shape as well as colour tells these apart. Nothing reported is an empty circle: it is not a miss.
export const STATES = {
  verified: { icon: CircleCheck, label: "verified", color: "text-success" },
  waiting: { icon: Clock3, label: "waiting", color: "text-late" },
  qazaDue: { icon: RotateCcw, label: "qazaDue", color: "text-late" },
  qazaWaiting: { icon: Clock3, label: "waiting", color: "text-late" },
  qazaDone: { icon: CircleCheck, label: "COMPLETED", color: "text-success" },
  none: { icon: Circle, label: "notReported", color: "text-muted-foreground" },
};
const QAZA_STATES = { COMPLETION_PENDING: "qazaWaiting", COMPLETED: "qazaDone" };

/** The wording for where a prayer was. Used for records and for requests. */
export function placeKey({ kind, location, congregation }) {
  if (kind === "QAZA") return "QAZA";
  if (location === "HOME") return "homePlace";
  return congregation ? "mosqueJamaat" : "mosqueAlone";
}

/** One prayer of a day: what is known about it, and which of the states above it is in. */
export function readPrayer(prayer, { records, pending = [], qazas = [] }) {
  const find = (list) => list.find((r) => r.prayer === prayer);
  const record = find(records);
  const request = find(pending);
  if (record?.kind === "QAZA") return { known: record, state: QAZA_STATES[find(qazas)?.status] ?? "qazaDue" };
  if (record) return { known: record, state: "verified" };
  return request ? { known: request, state: "waiting" } : { state: "none" };
}

export function StateMark({ state, className }) {
  const { icon: Icon, color } = STATES[state];
  return <Icon aria-hidden="true" className={cn("size-6 shrink-0", color, className)} />;
}

/** A day at a glance: five marks, with the meaning of each for a screen reader. */
export function DayDots({ day }) {
  const { t } = useText();
  return (
    <span className="flex gap-1.5">
      {PRAYERS.map((prayer) => {
        const { state } = readPrayer(prayer, day);
        return (
          <span key={prayer}>
            <StateMark state={state} className="size-5" />
            <span className="sr-only">{t(prayer)}: {t(STATES[state].label)}. </span>
          </span>
        );
      })}
    </span>
  );
}
