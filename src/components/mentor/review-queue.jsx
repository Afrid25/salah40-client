"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { loadRequests, useMentor } from "@/components/mentor/mentor-shell";
import { PageHeader } from "@/components/mentor/page-header";
import { ErrorNote, Field, Form, Loaded } from "@/components/parts";
import { placeKey } from "@/components/prayer-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

function ReviewItem({ item, done }) {
  const { t, day } = useText();
  const action = useAction();
  const [isRejecting, setRejecting] = useState(false);
  const send = (body) => api.post(`/requests/${item._id}/review`, body).then(done);
  const person = item.enrollmentId.participantId;
  return (
    <li className="grid gap-3 rounded-xl border bg-card p-4">
      <div className="leading-relaxed">
        <p className="font-semibold">{person.displayName} <span className="text-sm font-normal text-muted-foreground">{person.code}</span></p>
        <p className="flex flex-wrap items-center gap-2">
          {t(item.prayer)} · {day(item.date)}
          {item.late && <Badge variant="outline" className="border-late text-late">{t("late")}</Badge>}
        </p>
        <p className="text-sm text-muted-foreground">{t(placeKey(item))}</p>
      </div>
      {isRejecting ? (
        <>
          <Form action={action} submitLabel={t("reject")} onSubmit={(v) => send({ ...v, decision: "REJECTED" })}>
            <Field label={t("reason")} name="reason" minLength={3} required />
          </Form>
          <Button variant="ghost" onClick={() => { action.clear(); setRejecting(false); }}>{t("cancel")}</Button>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Button className="min-h-13 text-base" disabled={action.busy} onClick={() => action.run(() => send({ decision: "ACCEPTED" }))}><Check aria-hidden="true" />{t("accept")}</Button>
            <Button variant="outline" className="min-h-13 text-base" onClick={() => setRejecting(true)}><X aria-hidden="true" />{t("reject")}</Button>
          </div>
          <ErrorNote error={action.error} />
        </>
      )}
    </li>
  );
}

/** Submissions waiting for this mentor, oldest first. Each decision also updates the tab's count. */
export function ReviewPage() {
  const { t } = useText();
  const { pending } = useMentor();
  const requests = useLoad("queue", loadRequests);
  const done = () => { requests.reload(); pending.reload(); };
  return (
    <>
      <PageHeader title={t("toReview")} />
      <Loaded from={requests}>{(list) => (
        <ul className="grid gap-3">{list.map((r) => <ReviewItem key={r._id} item={r} done={done} />)}</ul>
      )}</Loaded>
    </>
  );
}
