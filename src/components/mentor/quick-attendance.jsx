"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import { CircleCheck, CloudUpload } from "lucide-react";
import { readPrayer } from "@/components/prayer-states";
import { Button, buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useText } from "@/lib/hooks";
import { enqueue, isUnreached, onSynced, useQueue } from "@/lib/offline-queue";
import { participantPath } from "@/lib/mentor-routes";
import { cn } from "@/lib/utils";

const UNDO_MS = 5000;
/** What one tap records: the mosque, in congregation, on time. The server still checks the lock and who may. */
const QUICK_CHOICE = { kind: "ON_TIME", location: "MOSQUE", congregation: true };

/** Whether a prayer has a record of any kind. Waiting for review is not one yet. */
export const isRecorded = (day, prayer) => !["none", "waiting"].includes(readPrayer(prayer, day).state);

/**
 * Quick attendance for a roster. Taps show at once and are undone if the server refuses. `marks` holds
 * this page's own taps, one per child and prayer, so the lists, dots and counts follow without reloading
 * the roster. A tap the network could not carry waits in the queue and is amber until it is sent.
 */
export function useQuickAttendance({ date, current }) {
  const { t, err } = useText();
  const [marks, setMarks] = useState({});
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const queue = useQueue();
  // One key per slot until it is undone, so a double tap is the same save and never a second one.
  const keys = useRef(new Map());
  const slotOf = (id, prayer) => `${id}|${prayer}`;

  const setMark = (id, prayer, isOn) => setMarks(({ [slotOf(id, prayer)]: _old, ...rest }) => (isOn ? { ...rest, [slotOf(id, prayer)]: { id, prayer } } : rest));
  const setError = (id, error) => setErrors(({ [id]: _old, ...rest }) => (error ? { ...rest, [id]: error } : rest));

  // A record the queue has now sent counts like any other tap.
  const markSynced = useEffectEvent((item) => item.date === date && setMark(item.enrollmentId, item.prayer, true));
  useEffect(() => onSynced(markSynced), []);

  /** The entry as it is now, with this page's own taps on it. */
  function view(entry) {
    const own = Object.values(marks).filter((m) => m.id === entry._id);
    if (own.length === 0) return entry;
    return { ...entry, day: { ...entry.day, records: [...entry.day.records, ...own.map((m) => ({ prayer: m.prayer, ...QUICK_CHOICE }))] } };
  }

  /** Extra verified records on a prayer, from taps not yet in the roster's counts. */
  const extra = (prayer) => Object.values(marks).filter((m) => m.prayer === prayer).length;
  const isQueued = (id) => queue.items.some((i) => i.enrollmentId === id && i.prayer === current && i.date === date);

  async function undo(entry, prayer, saved) {
    const { id } = await saved;
    try {
      await api.post(`/requests/${id}/undo`);
      keys.current.delete(slotOf(entry._id, prayer));
      setMark(entry._id, prayer, false);
      setToast({ id: Date.now(), text: t("quickUndone") });
    } catch (error) {
      setToast({ id: Date.now(), text: err(error), isError: true });
    }
  }

  async function record(entry) {
    const prayer = current;
    const slot = slotOf(entry._id, prayer);
    if (!prayer || marks[slot] || isQueued(entry._id)) return;
    if (!keys.current.has(slot)) keys.current.set(slot, crypto.randomUUID());
    const key = keys.current.get(slot);
    const name = entry.participant.displayName;
    setError(entry._id, null);
    setMark(entry._id, prayer, true);
    const saved = api.post(`/enrollments/${entry._id}/attendance`, { ...QUICK_CHOICE, date, prayer, requestKey: key }, { retry: true });
    setToast({ id: Date.now(), text: t("quickDone", { name, prayer: t(prayer) }), undo: () => undo(entry, prayer, saved) });
    try {
      await saved;
    } catch (error) {
      setMark(entry._id, prayer, false);
      if (isUnreached(error)) {
        await enqueue({ key, enrollmentId: entry._id, name, date, prayer, ...QUICK_CHOICE }).catch(() => setError(entry._id, error));
        setToast({ id: Date.now(), text: t("quickQueued", { name, prayer: t(prayer) }) });
        return;
      }
      setError(entry._id, error);
      setToast(null);
    }
  }

  return { view, extra, record, errors, isMarked: (id) => Boolean(marks[slotOf(id, current)]), isQueued, toast, closeToast: () => setToast(null) };
}

/** The two buttons of a row: record the waqt now, or open the participant. */
export function RowActions({ entry, current, next, isSaving, isQueued, error, onRecord }) {
  const { t, err, clock } = useText();
  const hasRecord = current && isRecorded(entry.day, current);
  const isWaiting = current && readPrayer(current, entry.day).state === "waiting";
  let label = t("quickUnavailable");
  if (current) label = t("quickRecord", { prayer: t(current) });
  if (!current && next) label = t("quickNext", { prayer: t(next.prayer), time: clock(next.startsAt) });
  return (
    <div className="grid gap-1.5 md:w-80 md:shrink-0">
      <div className="flex flex-col gap-2 sm:flex-row">
        {isQueued ? (
          <Button disabled className="min-h-12 flex-1 bg-late text-white opacity-100 dark:text-[#2a1a00] disabled:opacity-100"><CloudUpload aria-hidden="true" className="size-5" />{t("quickQueuedLabel")}</Button>
        ) : hasRecord ? (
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
    <div role="status" className={cn("fixed inset-x-3 bottom-[calc(var(--bar-h)+env(safe-area-inset-bottom)+0.5rem)] z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border bg-card p-3 shadow-lg animate-in fade-in slide-in-from-bottom-2", toast.isError && "border-destructive text-destructive")}>
      <span className="min-w-0 break-words">{toast.text}</span>
      {toast.undo && <Button variant="outline" className="min-h-12" onClick={() => { onClose(); toast.undo(); }}>{t("quickUndo")}</Button>}
    </div>
  );
}
