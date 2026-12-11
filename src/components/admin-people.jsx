"use client";

import { useState } from "react";
import { ConsentDialog } from "@/components/consent";
import { EnrollDialog, EnrollEveryone } from "@/components/enroll";
import { ReassignDialog } from "@/components/mentors";
import { ErrorNote, Empty, Field, Form, Loaded, Modal, Panel, Select } from "@/components/parts";
import { AddParticipant, ParticipantList } from "@/components/participants";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

const loadMentors = async () => (await api.get("/admin/mentors?limit=100")).filter((m) => m.authorization === "AUTHORIZED");

/** The running cycle or, between cycles, the last one anybody took part in. */
async function findCycleWithPeople(cycles) {
  const running = cycles.filter((c) => c.state === "ACTIVE");
  for (const cycle of [...running, ...cycles.filter((c) => c.state !== "ACTIVE")]) {
    const { meta } = await api.page(`/enrollments?cycleId=${cycle._id}&limit=1`);
    if (meta.total > 0) return cycle._id;
  }
  return cycles[0]?._id ?? null;
}

function DeleteDialog({ enrollment, done, close }) {
  const { t } = useText();
  const person = enrollment.participantId;
  const [acknowledged, setAcknowledged] = useState(false);
  const action = useAction();
  const preview = useLoad(`delete|${person._id}`, () => api.post(`/admin/participants/${person._id}/deletion`));
  const acknowledge = (id) => action.run(async () => { await api.post(`/admin/deletions/${id}/acknowledge`); setAcknowledged(true); });
  return (
    <Modal title={t("deleteTitle", { name: person.displayName })} help={preview.data && t("deleteStep1", { n: preview.data.records })} close={close}>
      <Loaded from={preview}>{(p) => acknowledged ? (
        <Form action={action} submitLabel={t("remove")} onSubmit={async (v) => { await api.post(`/admin/deletions/${p.id}/execute`, v); done(); }}>
          <Field label={t("deleteStep2")} name="phrase" autoComplete="off" required />
          <Field label={t("reason")} name="reason" minLength={3} required />
        </Form>
      ) : (
        <><ErrorNote error={action.error} /><Button variant="destructive" disabled={action.busy} onClick={() => acknowledge(p.id)}>{t("continue")}</Button></>
      )}</Loaded>
      <Button variant="ghost" onClick={close}>{t("cancel")}</Button>
    </Modal>
  );
}

function PersonActions({ enrollment, canReassign, next, show }) {
  const { t } = useText();
  const person = enrollment.participantId;
  return (
    <>
      <Button variant="outline" onClick={() => show({ consent: person })}>{t("consent")}</Button>
      {next
        ? <Button variant="outline" disabled={!canReassign} onClick={() => show({ enroll: enrollment })}>{t("enrollInto", { n: next.number })}</Button>
        : <Button variant="outline" disabled={!canReassign} onClick={() => show({ reassign: enrollment })}>{t("changeMentor")}</Button>}
      <Button variant="destructive" onClick={() => show({ remove: enrollment })}>{t("remove")}</Button>
    </>
  );
}

function CycleList({ cycles, startId, today, mentors }) {
  const { t } = useText();
  const [chosen, setChosen] = useState(startId);
  const [version, setVersion] = useState(0);
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const refresh = () => { close(); setVersion(version + 1); };
  const open = cycles.find((c) => c.state === "ACTIVE") ?? cycles.find((c) => c.state === "SCHEDULED");
  const next = open && open._id !== chosen ? open : null; // where people from an earlier cycle may go on to
  return (
    <>
      {dialog?.enroll && <EnrollDialog enrollment={dialog.enroll} cycle={next} mentors={mentors.data} close={close} done={refresh} />}
      {next && <EnrollEveryone key={version} from={chosen} cycle={next} done={() => { setChosen(next._id); refresh(); }} />}
      {dialog?.consent && <ConsentDialog person={dialog.consent} today={today} close={close} done={refresh} />}
      {dialog?.reassign && <ReassignDialog enrollment={dialog.reassign} mentors={mentors.data} close={close} done={refresh} />}
      {dialog?.remove && <DeleteDialog enrollment={dialog.remove} close={close} done={refresh} />}
      <Panel title={t("participants")}>
        {cycles.length > 1 && (
          <Select label={t("campaign")} value={chosen} onChange={(e) => setChosen(e.target.value)}>
            {cycles.map((c) => <option key={c._id} value={c._id}>{t("cycle", { n: c.number })} ({t(c.state)})</option>)}
          </Select>
        )}
        <ParticipantList key={`${chosen}|${version}`} cycleId={chosen}
          actions={(e) => <PersonActions enrollment={e} canReassign={Boolean(mentors.data)} next={next} show={setDialog} />} />
      </Panel>
      {open && (
        <Panel title={t("addParticipant")}>
          <Loaded from={mentors}>{(list) => <AddParticipant cycle={open} mentors={list} onDone={() => { setChosen(open._id); refresh(); }} />}</Loaded>
        </Panel>
      )}
    </>
  );
}

export function AdminPeople({ cycles, today }) {
  const { t } = useText();
  const mentors = useLoad("active-mentors", loadMentors);
  const start = useLoad("people-cycle", () => findCycleWithPeople(cycles));
  if (cycles.length === 0) return <Empty>{t("noCampaign")}</Empty>;
  return <Loaded from={start}>{(id) => <CycleList cycles={cycles} startId={id} today={today} mentors={mentors} />}</Loaded>;
}
