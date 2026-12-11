"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ErrorNote, Field, Form, Loaded, Pager, Panel, Select, Stat } from "@/components/parts";
import { CampaignDay, PersonalDay } from "@/components/prayer-day";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

export const useCycles = () => useLoad("cycles", () => api.get("/cycles"));

/** The hero: the streak large, the three counts beneath it. */
export function Counts({ counts, streak }) {
  const { t, num } = useText();
  return (
    <section className="hero grid gap-5 rounded-2xl p-6 shadow-xs">
      {streak && (
        <div>
          <p className="text-sm leading-relaxed opacity-85">{t("streak")}</p>
          <p className="text-5xl font-bold leading-tight">{t("days", { n: streak.days })}</p>
          {streak.provisional && <p className="text-sm leading-relaxed opacity-85">{t("provisional")} ({num(streak.awaitingDays)})</p>}
        </div>
      )}
      <div className="grid grid-cols-3 divide-x divide-white/25">
      <Stat label={t("mosqueCount")} value={num(counts.mosque)} testId="mosque" />
      <Stat label={t("homeCount")} value={num(counts.home)} testId="home" />
      <Stat label={t("totalCount")} value={num(counts.total)} testId="total" />
      </div>
    </section>
  );
}

function QazaList({ enrollmentId, today, role, onSaved }) {
  const { t, day } = useText();
  const action = useAction();
  const list = useLoad(`qaza|${enrollmentId}`, () => api.get(`/enrollments/${enrollmentId}/qaza`));
  const send = async (id, path, body) => {
    await action.run(() => api.post(`/enrollments/${enrollmentId}/qaza/${id}/${path}`, body));
    list.reload();
    onSaved();
  };
  return (
    <Loaded from={list}>{(items) => (
      <ul className="divide-y">
        {items.map((q) => (
          <li key={q._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <span className="leading-relaxed">{t(q.prayer)} · {day(q.originalDate)}</span>
            <span className="flex flex-wrap items-center gap-2">
              <Badge variant={q.status === "COMPLETED" ? "default" : "secondary"}>{t(q.status)}</Badge>
              {q.status === "DUE" && <Button variant="outline" disabled={action.busy} onClick={() => send(q._id, "complete", { completedOn: today })}>{t(role === "MENTOR" ? "qazaConfirm" : "qazaDone")}</Button>}
              {q.status === "COMPLETION_PENDING" && role === "MENTOR" && (
                <>
                  <Button disabled={action.busy} onClick={() => send(q._id, "review", { accepted: true })}>{t("accept")}</Button>
                  <Button variant="outline" disabled={action.busy} onClick={() => send(q._id, "review", { accepted: false })}>{t("reject")}</Button>
                </>
              )}
            </span>
          </li>
        ))}
        <ErrorNote error={action.error} />
      </ul>
    )}</Loaded>
  );
}

/** All of someone's progress, or the part of it that the participant's `view` asks for. */
function ProgressView({ progress, enrollmentId, today, role, view, reload }) {
  const { t } = useText();
  const { streak, counts, cycle } = progress;
  const [version, setVersion] = useState(0);
  const isShown = (...views) => !view || views.includes(view);
  const saved = () => { setVersion(version + 1); reload(); };
  return (
    <div className="grid gap-4">
      {isShown("home") && <Counts counts={counts} streak={streak} />}
      {isShown("home", "prayers") && (
        <Panel title={t("cycle", { n: cycle.number })}>
          <CampaignDay key={view} enrollmentId={enrollmentId} today={today} cycle={cycle} isLatestOnly={view === "home"} onSaved={saved} />
        </Panel>
      )}
      {isShown("qaza") && (
        <Panel title={t("qazaTitle")}>
          <QazaList key={version} enrollmentId={enrollmentId} today={today} role={role} onSaved={reload} />
        </Panel>
      )}
    </div>
  );
}

function Rename({ enrollmentId, name, reload }) {
  const { t } = useText();
  const action = useAction();
  return (
    <details>
      <summary className="min-h-11 cursor-pointer content-center">{t("correctName")}</summary>
      <Form action={action} submitLabel={t("save")} onSubmit={async (v) => { await api.patch(`/enrollments/${enrollmentId}/participant`, v); reload(); }}>
        <Field label={t("name")} name="displayName" defaultValue={name} maxLength={100} required />
      </Form>
    </details>
  );
}

function Progress({ enrollmentId, today, role, view }) {
  const progress = useLoad(`progress|${enrollmentId}`, () => api.get(`/enrollments/${enrollmentId}/progress`));
  // Keep showing the last numbers while new ones load, so the page does not jump.
  const [seen, setSeen] = useState(null);
  if (progress.data && progress.data !== seen) setSeen(progress.data);
  const data = progress.data ?? seen;
  if (!data) return <Loaded from={progress}>{() => null}</Loaded>;
  return (
    <>
      {role !== "PARTICIPANT" && <h2 className="text-xl font-semibold leading-relaxed">{data.person.displayName} <span className="text-sm text-muted-foreground">{data.person.code}</span></h2>}
      {role === "MENTOR" && <Rename key={data.person.displayName} enrollmentId={enrollmentId} name={data.person.displayName} reload={progress.reload} />}
      <ProgressView progress={data} enrollmentId={enrollmentId} today={today} role={role} view={view} reload={progress.reload} />
    </>
  );
}

function TopThree({ cycleId }) {
  const { t, num } = useText();
  const top = useLoad(`top|${cycleId}`, () => api.get(`/cycles/${cycleId}/top`));
  return (
    <Panel title={t("topThree")}>
      <Loaded from={top}>{(list) => (
        <ul className="divide-y">
          {list.map((p, i) => (
            <li key={i} className="flex items-center gap-3 py-2"><Badge className="bg-accent text-accent-foreground">{num(p.rank)}</Badge><span className="leading-relaxed">{p.label}{p.mine && ` (${t("you")})`}</span></li>
          ))}
        </ul>
      )}</Loaded>
    </Panel>
  );
}

function MilestonePopup({ enrollmentId }) {
  const { t } = useText();
  const [closed, setClosed] = useState(false);
  const found = useLoad(`milestones|${enrollmentId}`, () => api.get(`/enrollments/${enrollmentId}/milestones`));
  const best = found.data?.at(-1);
  function close() {
    setClosed(true);
    api.post(`/enrollments/${enrollmentId}/milestones/seen`).catch(() => {});
  }
  return (
    <Dialog open={Boolean(best) && !closed} onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-center text-2xl leading-relaxed">{best && t("congrats", { n: best.runLength })}</DialogTitle>
          <DialogDescription className="text-center text-base leading-relaxed">{t("congratsBody")}</DialogDescription>
        </DialogHeader>
        <Button onClick={close}>{t("close")}</Button>
      </DialogContent>
    </Dialog>
  );
}

const currentCycle = (cycles) => cycles.find((c) => c.state === "ACTIVE") ?? cycles.find((c) => c.state === "ENDED") ?? cycles[0];

export function ParticipantHome({ view }) {
  const { t } = useText();
  const home = useLoad("participant", async () => {
    const [{ today, cycles }, enrollments] = await Promise.all([api.get("/cycles"), api.get("/enrollments")]);
    const cycle = currentCycle(cycles.filter((c) => enrollments.some((e) => e.cycleId === c._id)));
    return { today, cycle, enrollment: enrollments.find((e) => e.cycleId === cycle?._id) };
  });
  return (
    <Loaded from={home}>{({ today, enrollment, cycle }) => {
      if (!enrollment || cycle.state === "SCHEDULED") return <p className="text-center leading-relaxed">{t("noCycle")}</p>;
      return (
        <div className="grid gap-4">
          <MilestonePopup enrollmentId={enrollment._id} />
          {view === "ranking"
            ? <TopThree cycleId={cycle._id} />
            : <Progress enrollmentId={enrollment._id} today={today} role="PARTICIPANT" view={view} />}
        </div>
      );
    }}</Loaded>
  );
}

function ReviewItem({ item, done }) {
  const { t, day } = useText();
  const action = useAction();
  const [rejecting, setRejecting] = useState(false);
  const send = (body) => action.run(async () => { await api.post(`/requests/${item._id}/review`, body); done(); });
  const person = item.enrollmentId.participantId;
  const place = item.kind === "QAZA" ? "QAZA" : item.location === "HOME" ? "homePlace" : item.congregation ? "mosqueJamaat" : "mosqueAlone";
  return (
    <li className="grid gap-2 py-3">
      <p className="font-medium leading-relaxed">{person.displayName} <span className="text-sm text-muted-foreground">{person.code}</span></p>
      <p className="leading-relaxed">{t(item.prayer)} · {day(item.date)} · {t(place)}</p>
      {rejecting ? (
        <Form action={action} submitLabel={t("reject")} onSubmit={async (v) => { await api.post(`/requests/${item._id}/review`, { ...v, decision: "REJECTED" }); done(); }}>
          <Field label={t("reason")} name="reason" minLength={3} required />
        </Form>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button disabled={action.busy} onClick={() => send({ decision: "ACCEPTED" })}>{t("accept")}</Button>
          <Button variant="outline" onClick={() => setRejecting(true)}>{t("reject")}</Button>
          <ErrorNote error={action.error} />
        </div>
      )}
    </li>
  );
}

function ReviewQueue() {
  const requests = useLoad("requests", () => api.get("/requests?limit=50"));
  return <Loaded from={requests}>{(list) => <ul className="divide-y">{list.map((r) => <ReviewItem key={r._id} item={r} done={requests.reload} />)}</ul>}</Loaded>;
}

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

export function ParticipantList({ cycleId, onOpen, actions }) {
  const { t } = useText();
  const [page, setPage] = useState(1);
  const list = useLoad(`enrollments|${cycleId}|${page}`, () => api.page(`/enrollments?cycleId=${cycleId}&page=${page}`));
  return (
    <>
      <Loaded from={list} empty={t("noParticipants")}>{({ data, meta }) => (
        <>
          <ul className="divide-y">
            {data.map((e) => (
              <li key={e._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="leading-relaxed">
                  {e.participantId.displayName} <span className="text-sm text-muted-foreground">{e.participantId.code}</span>
                  {e.participantId.consentStatus !== "GRANTED" && <Badge variant="secondary">{t("consentNeeded")}</Badge>}
                </span>
                {!e.participantId.archivedAt && (
                  <span className="flex flex-wrap gap-2">
                    {onOpen && <Button variant="outline" onClick={() => onOpen(e._id)}>{t("open")}</Button>}
                    {actions?.(e, list.reload)}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <Pager meta={meta} page={page} setPage={setPage} />
        </>
      )}</Loaded>
    </>
  );
}

function MentorPeople({ today, cycle }) {
  const { t } = useText();
  const [version, setVersion] = useState(0);
  const [openId, setOpenId] = useState(null);
  if (openId) {
    return (
      <div className="grid gap-4">
        <Button variant="outline" className="justify-self-start" onClick={() => setOpenId(null)}>{t("back")}</Button>
        <Progress key={openId} enrollmentId={openId} today={today} role="MENTOR" />
      </div>
    );
  }
  return (
    <div className="grid gap-4">
      <Panel title={t("cycle", { n: cycle.number })}><ParticipantList key={version} cycleId={cycle._id} onOpen={setOpenId} /></Panel>
      {today <= cycle.endDate && <Panel title={t("addParticipant")}><AddParticipant cycle={cycle} onDone={() => setVersion(version + 1)} /></Panel>}
    </div>
  );
}

export function MentorHome({ view }) {
  const { t } = useText();
  const cycles = useCycles();
  return (
    <Loaded from={cycles}>{({ today, cycles: list }) => {
      const cycle = currentCycle(list);
      if (!cycle) return <p className="text-center">{t("noCycle")}</p>;
      if (view === "verify") return <Panel title={t("toReview")}><ReviewQueue /></Panel>;
      return <MentorPeople today={today} cycle={cycle} />;
    }}</Loaded>
  );
}

export function TrackerHome() {
  const { t } = useText();
  const prayers = useLoad("tracker", () => api.get("/tracker/prayers?limit=100"));
  const [seen, setSeen] = useState(null);
  if (prayers.data && prayers.data !== seen) setSeen(prayers.data);
  const data = prayers.data ?? seen;
  if (!data) return <Loaded from={prayers}>{() => null}</Loaded>;
  return (
    <div className="grid gap-4">
      <Counts counts={data.counts} />
      <Panel title={t("trackerTitle")}><PersonalDay data={data} reload={prayers.reload} /></Panel>
    </div>
  );
}
