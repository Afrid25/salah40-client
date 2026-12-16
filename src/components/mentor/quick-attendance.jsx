"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { readPrayer } from "@/components/prayer-states";
import { Button, buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useText } from "@/lib/hooks";
import { participantPath } from "@/lib/mentor-routes";
import { cn } from "@/lib/utils";

const UNDO_MS = 5000;
/** What one tap records: the mosque, in congregation, on time. The server still checks the lock and who may. */
const QUICK_CHOICE = { kind: "ON_TIME", location: "MOSQUE", congregation: true };

/** Whether a prayer has a record of any kind. Waiting for review is not one yet. */
export const isRecorded = (day, prayer) => !["none", "waiting"].includes(readPrayer(prayer, day).state);

/**
 * Quick attendance for a roster. Taps show at once and are undone if the server refuses. \`marks\` holds
 * this page's own taps, so the lists, dots and counts follow without reloading the roster.
 */
export function useQuickAttendance({ date, current }) {
  const { t, err } = useText();
  const [marks, setMarks] = useState({});
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  // One key per slot until it is undone, so a double tap is the same save and never a second one.
  const keys = useRef(new Map());

  const setMark = (id, mark) => setMarks(({ [id]: _old, ...rest }) => (mark ? { ...rest, [id]: mark } : rest));
  const setError = (id, error) => setErrors(({ [id]: _old, ...rest }) => (error ? { ...rest, [id]: error } : rest));

  /** The entry as it is now, with this page's own tap on it. */
  function view(entry) {
    const mark = marks[entry._id];
    if (!mark) return entry;
    return { ...entry, day: { ...entry.day, records: [...entry.day.records, { prayer: mark.prayer, ...QUICK_CHOICE }] } };
  }

  /** Extra verified records on a prayer, from taps not yet in the roster's counts. */
  const extra = (prayer) => Object.values(marks).filter((m) => m.prayer === prayer).length;

  async function undo(entry, prayer, saved) {
    const { id } = await saved;
    try {
      await api.post(`/requests/${id}/undo`);
      keys.current.delete(`${entry._id}|${prayer}`);
      setMark(entry._id, null);
      setToast({ id: Date.now(), text: t("quickUndone") });
    } catch (error) {
      setToast({ id: Date.now(), text: err(error), isError: true });
    }
  }

  async function record(entry) {
    const prayer = current;
    const slot = `${entry._id}|${prayer}`;
    if (!prayer || marks[entry._id]) return;
    if (!keys.current.has(slot)) keys.current.set(slot, crypto.randomUUID());
    setError(entry._id, null);
    setMark(entry._id, { prayer });
    const saved = api.post(`/enrollments/${entry._id}/attendance`, { ...QUICK_CHOICE, date, prayer, requestKey: keys.current.get(slot) });
    setToast({
      id: Date.now(), text: t("quickDone", { name: entry.participant.displayName, prayer: t(prayer) }),
      undo: () => undo(entry, prayer, saved),
    });
    try {
      await saved;
    } catch (error) {
      setMark(entry._id, null);
      setError(entry._id, error);
      setToast(null);
    }
  }

  return { view, extra, record, errors, isMarked: (id) => Boolean(marks[id]), toast, closeToast: () => setToast(null) };
}

/** The two buttons of a row: record the waqt now, or open the participant. */
export function RowActions({ entry, current, next, isSaving, error, onRecord }) {
  const { t, err, clock } = useText();
  const hasRecord = current && isRecorded(entry.day, current);
  const isWaiting = current && readPrayer(current, entry.day).state === "waiting";
  let label = t("quickUnavailable");
  if (current) label = t("quickRecord", { prayer: t(current) });
  if (!current && next) label = t("quickNext", { prayer: t(next.prayer), time: clock(next.startsAt) });
  return (
    <div className="grid gap-1.5 md:w-80 md:shrink-0">
      <div className="flex flex-col gap-2 sm:flex-row">
        {hasRecord ? (
          <Button disabled className="min-h-12 flex-1 bg-success text-white opacity-100 disabled:opacity-100">
            <CircleCheck aria-hidden="true" className={cn("size-5", isSaving && "animate-in zoom-in-50 duration-300")} />{t("quickRecorded")}
          </Button>
        ) : (
          <Button disabled={!current || isWaiting} onClick={onRecord} className="min-h-12 flex-1">
            {isWaiting ? t("waiting") : label}
          </Button>
        )}
        <Link href={participantPath(entry._id)} className={cn(buttonVariants({ variant: "outline" }), "min-h-12")}>{t("details")}</Link>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{err(error)}</p>}
    </div>
  );
}

/** A short message at the bottom of the screen, with Undo while the server would still allow it. */
export function Toast({ toast, onClose }) {
  const { t } = useText();
  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(close, UNDO_MS);
    return () => clearTimeout(timer);
  }, [toast]);
  if (!toast) return null;
  return (
    <div role="status" className={cn("fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border bg-card p-3 shadow-lg animate-in fade-in slide-in-from-bottom-2", toast.isError && "border-destructive text-destructive")}>
      <span className="min-w-0 break-words">{toast.text}</span>
      {toast.undo && <Button variant="outline" className="min-h-12" onClick={() => { onClose(); toast.undo(); }}>{t("quickUndo")}</Button>}
    </div>
  );
}
