"use client";

import { RotateCcw } from "lucide-react";
import { ErrorNote, Loaded } from "@/components/parts";
import { Recorders } from "@/components/prayer-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { addDays } from "@/lib/dates";
import { useAction, useLoad, useText } from "@/lib/hooks";

// From the confirmed rules: a Qaza made up by the end of the next day keeps the streak.
const QAZA_GRACE_DAYS = 1;

function QazaItem({ qaza: q, role, busy, today, send }) {
  const { t, day } = useText();
  const isMentor = role === "MENTOR";
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-3">
      <div className="leading-relaxed">
        <p className="flex items-center gap-2 font-medium"><RotateCcw aria-hidden="true" className="size-4 shrink-0 text-late" />{t(q.prayer)} · {day(q.originalDate)}</p>
        {q.status === "DUE" && <p className="text-sm text-muted-foreground">{t("qazaBy", { date: day(addDays(q.originalDate, QAZA_GRACE_DAYS)) })}</p>}
        {q.status !== "DUE" && <Recorders submittedBy={q.submittedBy} verifiedBy={q.verifiedBy} />}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{t(q.status)}</Badge>
        {q.status === "DUE" && <Button variant="outline" disabled={busy} onClick={() => send(q._id, "complete", { completedOn: today })}>{t(isMentor ? "qazaConfirm" : "qazaDone")}</Button>}
        {q.status === "COMPLETION_PENDING" && isMentor && (
          <>
            <Button disabled={busy} onClick={() => send(q._id, "review", { accepted: true })}>{t("accept")}</Button>
            <Button variant="outline" disabled={busy} onClick={() => send(q._id, "review", { accepted: false })}>{t("reject")}</Button>
          </>
        )}
      </div>
    </li>
  );
}

export function QazaList({ enrollmentId, today, role, onSaved }) {
  const { t } = useText();
  const action = useAction();
  const list = useLoad(`qaza|${enrollmentId}`, () => api.get(`/enrollments/${enrollmentId}/qaza`));
  const send = async (id, path, body) => {
    await action.run(() => api.post(`/enrollments/${enrollmentId}/qaza/${id}/${path}`, body));
    list.reload();
    onSaved();
  };
  return (
    <>
      <Loaded from={list} empty={t("noQaza")}>{(items) => (
        <ul className="divide-y">
          {items.map((q) => <QazaItem key={q._id} qaza={q} role={role} busy={action.busy} today={today} send={send} />)}
        </ul>
      )}</Loaded>
      <ErrorNote error={action.error} />
    </>
  );
}
