"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorNote, Field, Form, Loaded, Pager, Panel } from "@/components/parts";
import { ConsentDialog } from "@/components/consent";
import { Mentors, ReassignDialog } from "@/components/mentors";
import { AddParticipant, ParticipantList, useCycles } from "@/components/people";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

function Ranking({ cycle }) {
  const { t, num } = useText();
  const list = useLoad(`ranking|${cycle._id}`, () => api.get(`/admin/cycles/${cycle._id}/ranking`));
  const columns = ["rank", "name", "onTimeMosque", "fiveDays", "fajrIsha", "award"];
  return (
    <>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("rankingNote")}</p>
      <Loaded from={list}>{(rows) => (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t("ranking")}>
          <table className="w-full text-left text-sm">
            <thead><tr>{columns.map((c) => <th key={c} scope="col" className="p-2 font-medium">{t(c)}</th>)}</tr></thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.enrollmentId}>
                  <td className="p-2">{num(r.rank)}</td>
                  <td className="p-2 leading-relaxed">{r.displayName}</td>
                  <td className="p-2">{num(r.onTimeMosqueCount)}</td>
                  <td className="p-2">{num(r.fiveMosqueDays)}</td>
                  <td className="p-2">{num(r.fajrIshaMosqueCount)}</td>
                  <td className="p-2 leading-relaxed">{r.award}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}</Loaded>
    </>
  );
}

function Awards({ cycle, reload }) {
  const { t } = useText();
  const action = useAction();
  const title = (rank) => cycle.awards.find((a) => a.rank === rank)?.title ?? "";
  async function save(values) {
    const awards = [1, 2, 3].map((rank) => ({ rank, title: values[`a${rank}`].trim() })).filter((a) => a.title);
    await api.put(`/admin/cycles/${cycle._id}/awards`, { awards });
    reload();
  }
  return (
    <Form action={action} submitLabel={t("save")} onSubmit={save}>
      {[1, 2, 3].map((rank) => <Field key={rank} label={t("awardFor", { n: rank })} name={`a${rank}`} defaultValue={title(rank)} maxLength={100} />)}
    </Form>
  );
}

function CyclePanel({ cycle, reload }) {
  const { t, day } = useText();
  const action = useAction();
  const [asking, setAsking] = useState(false);
  return (
    <Panel title={t("cycle", { n: cycle.number })}>
      <p className="flex flex-wrap items-center gap-2 leading-relaxed"><Badge>{t(cycle.state)}</Badge>{day(cycle.startDate)} – {day(cycle.endDate)}</p>
      {cycle.state === "SCHEDULED" ? <Awards cycle={cycle} reload={reload} /> : <Ranking cycle={cycle} />}
      <ErrorNote error={action.error} />
      {cycle.state === "ENDED" && !asking && <Button variant="outline" onClick={() => setAsking(true)}>{t("finalize")}</Button>}
      {cycle.state === "ENDED" && asking && (
        <div className="grid gap-2">
          <p className="leading-relaxed">{t("finalizeWarn")}</p>
          <Button disabled={action.busy} onClick={() => action.run(async () => { await api.post(`/admin/cycles/${cycle._id}/finalize`); reload(); })}>{t("finalize")}</Button>
          <Button variant="ghost" onClick={() => setAsking(false)}>{t("cancel")}</Button>
        </div>
      )}
      {cycle.state === "FINALIZED" && (
        <>
          <a className={buttonVariants({ variant: "outline" })} href={`/api/admin/cycles/${cycle._id}/results.csv`} download>{t("download")}</a>
          <a className={buttonVariants({ variant: "outline" })} href={`/api/admin/cycles/${cycle._id}/results.csv?names=true`} download>{t("downloadNames")}</a>
        </>
      )}
    </Panel>
  );
}

function Campaign({ cycles }) {
  const { t } = useText();
  const action = useAction();
  const { series, cycles: list, today } = cycles.data;
  const post = (path) => async (values = {}) => { await api.post(path, values); cycles.reload(); };
  if (!series) {
    return (
      <Panel title={t("startSeries")}>
        <Form action={action} submitLabel={t("startSeries")} onSubmit={post("/admin/series")}>
          <Field label={t("name")} name="name" defaultValue="রিজাজুল ফজর" required />
          <Field label={t("startDate")} name="startDate" type="date" min={today} required />
        </Form>
      </Panel>
    );
  }
  const ended = list[0]?.endDate < today;
  return (
    <div className="grid gap-4">
      <Panel title={series.name}>
        {!series.pauseNext && <><Button variant="outline" disabled={action.busy} onClick={() => action.run(post("/admin/series/pause"))}>{t("pauseNext")}</Button><ErrorNote error={action.error} /></>}
        {series.pauseNext && (
          <>
            <p className="leading-relaxed">{t("pausedNote")}</p>
            <Form action={action} submitLabel={t("resume")} onSubmit={(v) => post("/admin/series/resume")(ended ? v : {})}>
              {ended && <Field label={t("startDate")} name="startDate" type="date" min={today} required />}
            </Form>
          </>
        )}
      </Panel>
      {list.map((c) => <CyclePanel key={c._id} cycle={c} reload={cycles.reload} />)}
    </div>
  );
}

function DeleteDialog({ enrollment, done, close }) {
  const { t } = useText();
  const person = enrollment.participantId;
  const [acknowledged, setAcknowledged] = useState(false);
  const action = useAction();
  const preview = useLoad(`delete|${person._id}`, () => api.post(`/admin/participants/${person._id}/deletion`));
  const acknowledge = (id) => action.run(async () => { await api.post(`/admin/deletions/${id}/acknowledge`); setAcknowledged(true); });
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="leading-relaxed">{t("deleteTitle", { name: person.displayName })}</DialogTitle>
          <DialogDescription className="leading-relaxed">{preview.data && t("deleteStep1", { n: preview.data.records })}</DialogDescription>
        </DialogHeader>
        <Loaded from={preview}>{(p) => acknowledged ? (
          <Form action={action} submitLabel={t("remove")} onSubmit={async (v) => { await api.post(`/admin/deletions/${p.id}/execute`, v); done(); }}>
            <Field label={t("deleteStep2")} name="phrase" autoComplete="off" required />
            <Field label={t("reason")} name="reason" minLength={3} required />
          </Form>
        ) : (
          <><ErrorNote error={action.error} /><Button variant="destructive" disabled={action.busy} onClick={() => acknowledge(p.id)}>{t("continue")}</Button></>
        )}</Loaded>
        <Button variant="ghost" onClick={close}>{t("cancel")}</Button>
      </DialogContent>
    </Dialog>
  );
}

function CodeDialog({ result, close }) {
  const { t } = useText();
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="leading-relaxed">{t("activationCode")}</DialogTitle>
          <DialogDescription className="leading-relaxed">{t("codeOnce")}</DialogDescription>
        </DialogHeader>
        <p className="text-center font-mono text-lg">{result.participantCode}</p>
        <p className="text-center font-mono text-2xl select-all">{result.code}</p>
        <Button onClick={close}>{t("close")}</Button>
      </DialogContent>
    </Dialog>
  );
}

function People({ cycle, today }) {
  const { t } = useText();
  const [version, setVersion] = useState(0);
  const [dialog, setDialog] = useState(null);
  const action = useAction();
  const mentors = useLoad("active-mentors", async () => (await api.get("/admin/mentors?limit=100")).filter((m) => m.authorization === "AUTHORIZED" && m.invitation === "ACCEPTED"));
  const refresh = () => { setDialog(null); setVersion(version + 1); };
  if (!cycle) return <p className="text-center">{t("none")}</p>;
  const actions = (e) => (
    <>
      <Button variant="outline" onClick={() => setDialog({ consent: e.participantId })}>{t("consent")}</Button>
      <Button variant="outline" disabled={!mentors.data} onClick={() => setDialog({ reassign: e })}>{t("changeMentor")}</Button>
      {e.participantId.consentStatus === "GRANTED" && <Button variant="outline" disabled={action.busy} onClick={() => action.run(async () => setDialog({ code: await api.post(`/admin/participants/${e.participantId._id}/code`) }))}>{t("getCode")}</Button>}
      <Button variant="destructive" onClick={() => setDialog({ remove: e })}>{t("remove")}</Button>
    </>
  );
  return (
    <div className="grid gap-4">
      {dialog?.code && <CodeDialog result={dialog.code} close={() => setDialog(null)} />}
      {dialog?.consent && <ConsentDialog person={dialog.consent} today={today} close={() => setDialog(null)} done={refresh} />}
      {dialog?.reassign && <ReassignDialog enrollment={dialog.reassign} mentors={mentors.data} close={() => setDialog(null)} done={refresh} />}
      {dialog?.remove && <DeleteDialog enrollment={dialog.remove} close={() => setDialog(null)} done={refresh} />}
      <Panel title={t("participants")}>
        <ErrorNote error={action.error} />
        <ParticipantList key={version} cycleId={cycle._id} actions={actions} />
      </Panel>
      <Panel title={t("addParticipant")}>
        <Loaded from={mentors}>{(list) => <AddParticipant cycle={cycle} mentors={list} onDone={refresh} />}</Loaded>
      </Panel>
    </div>
  );
}

function RecordLine({ record }) {
  const { t, day } = useText();
  const place = record.kind === "QAZA" ? "QAZA" : record.location === "HOME" ? "homePlace" : record.congregation ? "mosqueJamaat" : "mosqueAlone";
  return <p className="leading-relaxed">{t(record.prayer)} · {day(record.date)} · {t(place)}</p>;
}

function SpotCheck({ cycle, onFlag }) {
  const { t } = useText();
  const sample = useLoad(`spot|${cycle._id}`, () => api.get(`/admin/cycles/${cycle._id}/spot-check`));
  const action = useAction();
  return (
    <Loaded from={sample}>{(list) => (
      <ul className="divide-y">
        {list.map((r) => (
          <li key={r._id} className="grid gap-2 py-3">
            <RecordLine record={r} />
            <details>
              <summary className="cursor-pointer py-2">{t("flag")}</summary>
              <Form action={action} submitLabel={t("flag")} onSubmit={async (v) => { await api.post(`/admin/records/${r._id}/flag`, v); onFlag(); }}>
                <Field label={t("reason")} name="reason" minLength={3} required />
              </Form>
            </details>
          </li>
        ))}
      </ul>
    )}</Loaded>
  );
}

function ReviewCard({ review, done }) {
  const { t } = useText();
  const action = useAction();
  async function decide(values) {
    const { outcome, reason } = values;
    if (outcome === "WRONG") await api.post(`/admin/records/${review.recordId._id}/correct`, { action: "VOID", reason });
    await api.post(`/admin/reviews/${review._id}/decide`, { outcome, reason });
    done();
  }
  return (
    <li className="grid gap-3 py-3">
      <RecordLine record={review.recordId} />
      <p className="leading-relaxed text-muted-foreground">{review.flagReason}</p>
      <Form action={action} submitLabel={t("confirm")} onSubmit={decide}>
        <fieldset className="flex flex-wrap gap-4">
          {["UPHELD", "UNCLEAR", "WRONG"].map((o) => (
            <label key={o} className="flex min-h-11 items-center gap-2"><input type="radio" name="outcome" value={o} required className="size-5" />{t(o)}{o === "WRONG" && ` (${t("voidRecord")})`}</label>
          ))}
        </fieldset>
        <Field label={t("reason")} name="reason" minLength={3} required />
      </Form>
    </li>
  );
}

function Oversight({ cycle }) {
  const { t } = useText();
  const open = useLoad("reviews", () => api.get("/admin/reviews"));
  return (
    <div className="grid gap-4">
      <Panel title={t("openReviews")}>
        <Loaded from={open}>{(list) => <ul className="divide-y">{list.map((r) => <ReviewCard key={r._id} review={r} done={open.reload} />)}</ul>}</Loaded>
      </Panel>
      {cycle && <Panel title={t("spotCheck")}><SpotCheck cycle={cycle} onFlag={open.reload} /></Panel>}
      <Panel title={t("auditLog")}><AuditLog /></Panel>
    </div>
  );
}

function AuditLog() {
  const { time } = useText();
  const [page, setPage] = useState(1);
  const log = useLoad(`audit|${page}`, () => api.page(`/admin/audit?page=${page}`));
  return (
    <Loaded from={log}>{({ data, meta }) => (
      <>
        <ul className="divide-y text-sm">
          {data.map((a) => (
            <li key={a._id} className="py-2 leading-relaxed">
              <span className="font-mono">{a.action}</span> {a.outcome === "REFUSED" && <Badge variant="destructive">REFUSED</Badge>}
              <br /><span className="text-muted-foreground">{time(a.createdAt)} · {a.actorRole}{a.reason && ` · ${a.reason}`}</span>
            </li>
          ))}
        </ul>
        <Pager meta={meta} page={page} setPage={setPage} />
      </>
    )}</Loaded>
  );
}

export function AdminHome() {
  const { t } = useText();
  const cycles = useCycles();
  const tabs = { campaign: "campaign", mentors: "mentors", people: "participants", reviews: "reviews" };
  return (
    <Loaded from={cycles}>{({ cycles: list, today }) => {
      const open = list.find((c) => c.state === "ACTIVE") ?? list.find((c) => c.state === "SCHEDULED");
      return (
        <Tabs defaultValue="campaign">
          <TabsList className="flex w-full flex-wrap">{Object.entries(tabs).map(([v, key]) => <TabsTrigger key={v} value={v}>{t(key)}</TabsTrigger>)}</TabsList>
          <TabsContent value="campaign"><Campaign cycles={cycles} /></TabsContent>
          <TabsContent value="mentors"><Mentors /></TabsContent>
          <TabsContent value="people"><People cycle={open} today={today} /></TabsContent>
          <TabsContent value="reviews"><Oversight cycle={open ?? list[0]} /></TabsContent>
        </Tabs>
      );
    }}</Loaded>
  );
}
