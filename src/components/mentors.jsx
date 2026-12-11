"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, ErrorNote, Field, Form, Loaded, Modal, Pager, Panel, Select } from "@/components/parts";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

function RevokeDialog({ mentor, close, done }) {
  const { t } = useText();
  const action = useAction();
  return (
    <Modal title={`${t("revoke")}: ${mentor.name}`} help={t("revokeHelp")} close={close}>
      {mentor.children > 0 && <p className="leading-relaxed font-medium">{t("childrenNeedMentor", { n: mentor.children })}</p>}
      <Form action={action} submitLabel={t("revoke")} onSubmit={async (v) => { await api.post(`/admin/mentors/${mentor._id}/revoke`, v); done(); }}>
        <Field label={t("reason")} name="reason" minLength={3} required />
      </Form>
      <Button variant="ghost" onClick={close}>{t("cancel")}</Button>
    </Modal>
  );
}

function HistoryDialog({ mentor, close }) {
  const { t, time } = useText();
  const [page, setPage] = useState(1);
  const log = useLoad(`history|${mentor._id}|${page}`, () => api.page(`/admin/mentors/${mentor._id}/history?page=${page}`));
  return (
    <Modal title={`${t("history")}: ${mentor.name}`} help={mentor.email} close={close}>
      <Loaded from={log}>{({ data, meta }) => (
        <>
          <ul className="divide-y text-sm">
            {data.map((a) => (
              <li key={a._id} className="py-2 leading-relaxed">
                <p className="font-medium">{t(a.action)}</p>
                <p className="text-muted-foreground">{time(a.createdAt)} · {a.actorId?.name ?? t("system")}</p>
                {a.reason && <p>{a.reason}</p>}
              </li>
            ))}
          </ul>
          <Pager meta={meta} page={page} setPage={setPage} />
        </>
      )}</Loaded>
    </Modal>
  );
}

function MentorRow({ mentor, busy, act, show }) {
  const { t } = useText();
  const allowed = mentor.authorization === "AUTHORIZED";
  const path = `/admin/mentors/${mentor._id}`;
  return (
    <li className="grid gap-3 rounded-xl border p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,auto)] md:items-center md:rounded-none md:border-0 md:px-0">
      <div className="leading-relaxed">
        <p className="font-medium break-words">{mentor.name}</p>
        <p className="text-sm break-words text-muted-foreground">{mentor.email}</p>
        <p className="mt-1 flex flex-wrap gap-2">
          <Badge variant={allowed ? "secondary" : "destructive"}>{t(mentor.authorization)}</Badge>
          {!mentor.hasSignedIn && <Badge variant="secondary">{t("notSignedInYet")}</Badge>}
          {!allowed && mentor.children > 0 && <Badge variant="destructive">{t("childrenNeedMentor", { n: mentor.children })}</Badge>}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {allowed && <Button variant="outline" disabled={busy} onClick={() => act(`${path}/${mentor.hasSignedIn ? "password" : "welcome"}`, {}, "emailSent")}>{t(mentor.hasSignedIn ? "sendReset" : "sendWelcome")}</Button>}
        {allowed && <Button variant="outline" onClick={() => show({ suspend: mentor })}>{t("suspend")}</Button>}
        {mentor.authorization === "SUSPENDED" && <Button variant="outline" disabled={busy} onClick={() => act(`${path}/suspend`, { suspended: false })}>{t("reinstate")}</Button>}
        {mentor.authorization !== "REVOKED" && <Button variant="destructive" onClick={() => show({ revoke: mentor })}>{t("revoke")}</Button>}
        <Button variant="ghost" onClick={() => show({ history: mentor })}>{t("history")}</Button>
      </div>
    </li>
  );
}

export function Mentors() {
  const { t } = useText();
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const list = useLoad(`mentors|${page}`, () => api.page(`/admin/mentors?page=${page}`));
  const add = useAction();
  const change = useAction();
  const [notice, setNotice] = useState(null);
  const act = (path, body, said = null) => { setNotice(null); return change.run(async () => { await api.post(path, body); setNotice(said); list.reload(); }); };
  async function authorize(values) {
    const { emailSent } = await api.post("/admin/mentors", values);
    setNotice(emailSent ? "emailSent" : "emailNotSent");
    list.reload();
  }
  const close = () => setDialog(null);
  return (
    <>
      {dialog?.history && <HistoryDialog mentor={dialog.history} close={close} />}
      {dialog?.suspend && <ConfirmDialog title={`${t("suspend")}: ${dialog.suspend.name}`} help={t("suspendHelp")} confirmLabel={t("suspend")} close={close}
        work={{ ...change, run: () => act(`/admin/mentors/${dialog.suspend._id}/suspend`, { suspended: true }) }} />}
      {dialog?.revoke && <RevokeDialog mentor={dialog.revoke} close={close} done={() => { close(); list.reload(); }} />}
      <Panel title={t("mentors")}>
        <ErrorNote error={change.error} />
        {notice && <p role="status" className="rounded-xl bg-secondary p-3 leading-relaxed">{t(notice)}</p>}
        <Loaded from={list}>{({ data, meta }) => (
          <>
            <ul className="grid gap-3 md:gap-0 md:divide-y">{data.map((m) => <MentorRow key={m._id} mentor={m} busy={change.busy} act={act} show={setDialog} />)}</ul>
            <Pager meta={meta} page={page} setPage={setPage} />
          </>
        )}</Loaded>
      </Panel>
      <Panel title={t("authorizeMentor")}>
        <p className="leading-relaxed text-muted-foreground">{t("authorizeHelp")}</p>
        <Form action={add} submitLabel={t("authorizeMentor")} onSubmit={authorize}>
          <Field label={t("name")} name="name" required />
          <Field label={t("email")} name="email" type="email" required />
        </Form>
      </Panel>
    </>
  );
}

/** Moves a child to another mentor, for instance after the first one was revoked. */
export function ReassignDialog({ enrollment, mentors, close, done }) {
  const { t } = useText();
  const action = useAction();
  const others = mentors.filter((m) => m._id !== enrollment.mentorId);
  return (
    <Modal title={enrollment.participantId.displayName} help={t("changeMentorHelp")} close={close}>
      {others.length === 0 ? <p>{t("none")}</p> : (
        <Form action={action} submitLabel={t("save")} onSubmit={async (v) => { await api.patch(`/admin/enrollments/${enrollment._id}/mentor`, v); done(); }}>
          <Select label={t("mentor")} name="mentorId" required>{others.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}</Select>
        </Form>
      )}
    </Modal>
  );
}
