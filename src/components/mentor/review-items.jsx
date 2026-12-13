"use client";

import { useState } from "react";
import { Check, CheckCheck, RotateCcw, X } from "lucide-react";
import { Field, Modal } from "@/components/parts";
import { PRAYER_ICONS } from "@/components/prayer-states";
import { placeKey, PRAYERS } from "@/components/prayer-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useText } from "@/lib/hooks";

const MIN_REASON = 3; // what the server asks for

/**
 * Waiting requests by prayer day, oldest day first: the oldest has waited longest, and days
 * confirmed in order keep a child's streak and milestones filling in as they happened.
 * Within a day, Fajr to Isha.
 */
export function byDate(requests) {
  const days = Map.groupBy(requests, (r) => r.date);
  return [...days.keys()].sort().map((date) => ({
    date,
    items: days.get(date).toSorted((a, b) => PRAYERS.indexOf(a.prayer) - PRAYERS.indexOf(b.prayer)),
  }));
}

function RejectForm({ busy, onReject, onCancel }) {
  const { t } = useText();
  const [reason, setReason] = useState("");
  const isValid = reason.trim().length >= MIN_REASON;
  const submit = (event) => { event.preventDefault(); if (isValid) onReject(reason.trim()); };
  return (
    <form onSubmit={submit} className="grid gap-2">
      <Field label={t("reason")} name="reason" value={reason} minLength={MIN_REASON} required autoComplete="off" onChange={(e) => setReason(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <Button type="submit" variant="destructive" className="min-h-11" disabled={busy || !isValid}>{t("rejectItem")}</Button>
        <Button type="button" variant="ghost" className="min-h-11" onClick={onCancel}>{t("cancel")}</Button>
      </div>
    </form>
  );
}

function Actions({ busy, onApprove, onReject }) {
  const { t } = useText();
  const [isRejecting, setRejecting] = useState(false);
  if (isRejecting) return <RejectForm busy={busy} onReject={onReject} onCancel={() => setRejecting(false)} />;
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button className="min-h-11" disabled={busy} onClick={onApprove}><Check aria-hidden="true" />{t("approve")}</Button>
      <Button variant="outline" className="min-h-11" disabled={busy} onClick={() => setRejecting(true)}><X aria-hidden="true" />{t("rejectItem")}</Button>
    </div>
  );
}

/** What was sent, how, when and by whom. */
function ItemFacts({ item }) {
  const { t, day, time } = useText();
  const Icon = PRAYER_ICONS[item.prayer];
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-info"><Icon aria-hidden="true" className="size-6" /></span>
      <div className="grid min-w-0 gap-0.5 leading-relaxed">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {t(item.prayer)}
          {item.late
            ? <Badge variant="outline" className="border-late text-late">{t("chipLate")}</Badge>
            : <Badge variant="secondary">{t("onTime")}</Badge>}
        </p>
        <p className="text-sm">{t(placeKey(item))}</p>
        {item.late && <p className="text-sm text-muted-foreground">{t("forDate", { date: day(item.date) })} · {t("sentOn", { date: day(item.submittedOn) })}</p>}
        <p className="text-sm text-muted-foreground">{t("sentAt", { name: item.submittedBy?.name ?? t("childSubmitted"), time: time(item.createdAt) })}</p>
      </div>
    </div>
  );
}

export function RequestItem({ item, busy, onApprove, onReject }) {
  return (
    <li className="grid gap-3 rounded-xl border bg-card p-3">
      <ItemFacts item={item} />
      <Actions busy={busy} onApprove={() => onApprove(item)} onReject={(reason) => onReject(item, reason)} />
    </li>
  );
}

/** Lists exactly what one click would approve, before it does. */
function ApproveDayDialog({ date, items, busy, onConfirm, close }) {
  const { t, day } = useText();
  return (
    <Modal title={t("approveDayTitle", { date: day(date) })} help={t("approveDayHelp")} close={close}>
      <ul className="grid gap-1.5 leading-relaxed">
        {items.map((i) => <li key={i._id} className="flex items-center gap-2"><Check aria-hidden="true" className="size-4 shrink-0 text-success" />{t(i.prayer)} · {t(placeKey(i))}</li>)}
      </ul>
      <Button className="min-h-11" disabled={busy} onClick={onConfirm}>{t("approveCount", { n: items.length })}</Button>
      <Button variant="ghost" className="min-h-11" onClick={close}>{t("cancel")}</Button>
    </Modal>
  );
}

export function DayGroup({ date, items, busy, onApprove, onReject, onApproveDay }) {
  const { t, day } = useText();
  const [isConfirming, setConfirming] = useState(false);
  const headingId = `day-${date}`;
  const confirm = () => { setConfirming(false); onApproveDay(date, items); };
  return (
    <section aria-labelledby={headingId} className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={headingId} className="text-lg leading-relaxed font-semibold">{day(date)}</h2>
        <Button variant="outline" className="min-h-11" disabled={busy} onClick={() => setConfirming(true)}><CheckCheck aria-hidden="true" />{t("approveDay")}</Button>
      </div>
      <ul className="grid gap-2">
        {items.map((i) => <RequestItem key={i._id} item={i} busy={busy} onApprove={onApprove} onReject={onReject} />)}
      </ul>
      {isConfirming && <ApproveDayDialog date={date} items={items} busy={busy} onConfirm={confirm} close={() => setConfirming(false)} />}
    </section>
  );
}

/** A Qaza the child says they made up, with the same two decisions the Qaza list offers. */
export function QazaItem({ qaza, busy, onDecide }) {
  const { t, day } = useText();
  return (
    <li className="grid gap-3 rounded-xl border bg-card p-3">
      <div className="grid gap-0.5 leading-relaxed">
        <p className="flex items-center gap-2 font-semibold"><RotateCcw aria-hidden="true" className="size-4 shrink-0 text-late" />{t(qaza.prayer)} · {day(qaza.originalDate)}</p>
        {qaza.completedOn && <p className="text-sm text-muted-foreground">{t("completedOnDate", { date: day(qaza.completedOn) })}</p>}
        {qaza.submittedBy?.name && <p className="text-sm text-muted-foreground">{t("recordedBy", { name: qaza.submittedBy.name })}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button className="min-h-11" disabled={busy} onClick={() => onDecide(qaza, true)}><Check aria-hidden="true" />{t("approve")}</Button>
        <Button variant="outline" className="min-h-11" disabled={busy} onClick={() => onDecide(qaza, false)}><X aria-hidden="true" />{t("rejectItem")}</Button>
      </div>
    </li>
  );
}
