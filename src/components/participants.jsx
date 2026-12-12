"use client";

import { useState } from "react";
import { Field, Form, Loaded, Pager, Select } from "@/components/parts";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";
import { withLinks } from "@/lib/links";

export const useCycles = () => useLoad("cycles", () => api.get("/cycles"));

export function AddParticipant({ cycle, mentors, onDone }) {
  const { t } = useText();
  const action = useAction();
  const [duplicate, setDuplicate] = useState(false);
  async function add(values) {
    try {
      await api.post("/participants", { ...values, cycleId: cycle._id, ...(duplicate && { confirmNotDuplicate: true }) });
      setDuplicate(false);
      onDone();
    } catch (error) {
      if (error.code === "POSSIBLE_DUPLICATE") setDuplicate(true); // sending again confirms
      throw error;
    }
  }
  return (
    <Form action={action} submitLabel={t(duplicate ? "confirm" : "addParticipant")} onSubmit={add}>
      <Field label={t("name")} name="displayName" maxLength={100} required />
      <Field label={t("birthDate")} name="birthDate" type="date" required />
      {mentors && <Select label={t("mentor")} name="mentorId" required>{mentors.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}</Select>}
    </Form>
  );
}

function Row({ enrollment, children }) {
  const { t } = useText();
  const { displayName, code, consentStatus, archivedAt } = enrollment.participantId;
  const adder = enrollment.addedBy;
  return (
    <li className="grid gap-3 rounded-xl border p-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:rounded-none md:border-0 md:px-0">
      <div className="min-w-0 leading-relaxed">
        <p className="font-semibold break-words">{displayName}</p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {code}
          {archivedAt ? <Badge variant="destructive">{t("removed")}</Badge> : consentStatus !== "GRANTED" && <Badge variant="secondary">{t("consentNeeded")}</Badge>}
        </p>
        {adder && <p className="text-sm text-muted-foreground">{t("addedBy", { name: adder })}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </li>
  );
}

/** The Admin's list: cards on a phone, lines of a table on wider screens. */
export function ParticipantList({ cycleId, actions }) {
  const { t } = useText();
  const [page, setPage] = useState(1);
  const list = useLoad(`enrollments|${cycleId}|${page}`, () => api.page(`/enrollments?cycleId=${cycleId}&page=${page}`));
  return (
    <Loaded from={list} empty={t("noParticipants")}>{({ data, meta }) => (
      <>
        <ul className="grid gap-3 md:gap-0 md:divide-y">
          {withLinks(data, "participantId").map((e) => <Row key={e._id} enrollment={e}>{actions(e)}</Row>)}
        </ul>
        <Pager meta={meta} page={page} setPage={setPage} />
      </>
    )}</Loaded>
  );
}
