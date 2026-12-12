"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { useMentor } from "@/components/mentor/mentor-shell";
import { NotFoundPage, PageHeader } from "@/components/mentor/page-header";
import { byDate, DayGroup, QazaItem } from "@/components/mentor/review-items";
import { StatusAvatar } from "@/components/mentor/review-status";
import { Empty, Loaded } from "@/components/parts";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";
import { VERIFY } from "@/lib/mentor-routes";

const MOST_REQUESTS = 100; // the most the server sends at once; more waits for the next visit

/** One participant's summary, what they sent that waits, and their Qaza completions that wait. */
async function loadReview(enrollmentId) {
  const [entries, requests, qazas] = await Promise.all([
    api.get(`/roster?enrollmentId=${enrollmentId}`),
    api.get(`/requests?enrollmentId=${enrollmentId}&limit=${MOST_REQUESTS}`),
    api.get(`/enrollments/${enrollmentId}/qaza`),
  ]);
  return { entry: entries[0], requests, qazas: qazas.filter((q) => q.status === "COMPLETION_PENDING") };
}

const without = (set, ids) => new Set([...set].filter((id) => !ids.includes(id)));

/**
 * Decisions show at once and are undone if the server refuses. When another mentor decided first
 * (409), the item stays gone, since it no longer waits, and the page says who it was.
 */
function useReview(enrollmentId) {
  const { waiting } = useMentor();
  const data = useLoad(`review|${enrollmentId}`, () => loadReview(enrollmentId));
  const [hidden, setHidden] = useState(() => new Set());
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hasApproved, setApproved] = useState(false);

  async function act(ids, work, isApproval) {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    setHidden((h) => new Set([...h, ...ids]));
    try {
      const result = await work();
      if (isApproval) setApproved(true);
      if (result?.skipped?.length) setNotice({ kind: "skipped", n: result.skipped.length });
    } catch (error) {
      if (error.code === "ALREADY_REVIEWED") setNotice({ kind: "conflict", by: error.details?.by });
      else {
        setHidden((h) => without(h, ids));
        setNotice({ kind: "error", error });
      }
    } finally {
      setBusy(false);
      data.reload();
      waiting.reload();
    }
  }

  const review = (body) => (item) => act([item._id], () => api.post(`/requests/${item._id}/review`, body), body.decision === "ACCEPTED");
  return {
    data, hidden, notice, busy, hasApproved,
    approve: review({ decision: "ACCEPTED" }),
    reject: (item, reason) => review({ decision: "REJECTED", reason })(item),
    approveDay: (date, items) => act(items.map((i) => i._id), () => api.post(`/enrollments/${enrollmentId}/requests/approve-day`, { date, requestIds: items.map((i) => i._id) }), true),
    decideQaza: (qaza, accepted) => act([qaza._id], () => api.post(`/enrollments/${enrollmentId}/qaza/${qaza._id}/review`, { accepted }), accepted),
  };
}

function Notice({ notice }) {
  const { t, err } = useText();
  if (!notice) return null;
  if (notice.kind === "error") {
    return <Alert variant="destructive" role="alert"><CircleAlert aria-hidden="true" /><AlertDescription>{err(notice.error)}</AlertDescription></Alert>;
  }
  const text = notice.kind === "skipped" ? t("skippedSome", { n: notice.n }) : notice.by ? t("reviewedBy", { name: notice.by }) : t("reviewedByOther");
  return <Alert role="status"><Info aria-hidden="true" /><AlertDescription>{text}</AlertDescription></Alert>;
}

function AllDone() {
  const { t } = useText();
  return (
    <div className="grid gap-2">
      <p className="flex items-center justify-center gap-2 text-lg leading-relaxed font-semibold text-success"><CircleCheck aria-hidden="true" />{t("reviewAllDone")}</p>
      <Empty>{t("nothingToReview")}</Empty>
    </div>
  );
}

function Header({ entry, review }) {
  const { t } = useText();
  const { participant: p, username, addedBy } = entry;
  return (
    <PageHeader title={p.displayName} back={{ href: VERIFY, label: t("backToVerify") }}>
      <div className="flex items-center gap-3">
        <StatusAvatar name={p.displayName} review={review} size="lg" />
        <div className="grid min-w-0 gap-0.5 text-sm leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">{t("reviewSummary", { prayers: review.pendingCount, qazas: review.pendingQazaCount })}</p>
          {username && <p className="font-mono break-all">@{username}</p>}
          {addedBy && <p>{t("addedBy", { name: addedBy })}</p>}
        </div>
      </div>
    </PageHeader>
  );
}

function Queue({ state, requests, qazas }) {
  const { t } = useText();
  const { busy, approve, reject, approveDay, decideQaza } = state;
  return (
    <>
      {byDate(requests).map(({ date, items }) => (
        <DayGroup key={date} date={date} items={items} busy={busy} onApprove={approve} onReject={reject} onApproveDay={approveDay} />
      ))}
      {qazas.length > 0 && (
        <section aria-labelledby="qaza-heading" className="grid gap-2">
          <h2 id="qaza-heading" className="text-lg leading-relaxed font-semibold">{t("qazaCompletions")}</h2>
          <ul className="grid gap-2">{qazas.map((q) => <QazaItem key={q._id} qaza={q} busy={busy} onDecide={decideQaza} />)}</ul>
        </section>
      )}
    </>
  );
}

function Review({ state, loaded }) {
  const { hidden, notice, hasApproved } = state;
  const requests = loaded.requests.filter((r) => !hidden.has(r._id));
  const qazas = loaded.qazas.filter((q) => !hidden.has(q._id));
  const isEmpty = requests.length + qazas.length === 0;
  const review = {
    pendingCount: requests.length,
    pendingQazaCount: qazas.length,
    allVerified: isEmpty && (loaded.entry.review.allVerified || hasApproved),
  };
  return (
    <>
      <Header entry={loaded.entry} review={review} />
      <div aria-live="polite"><Notice notice={notice} /></div>
      {isEmpty ? <AllDone /> : <Queue state={state} requests={requests} qazas={qazas} />}
    </>
  );
}

/** One participant's waiting items, by day, each approved or rejected on its own or a day at once. */
export function ParticipantReview({ enrollmentId }) {
  const { t } = useText();
  const state = useReview(enrollmentId);
  if (state.data.error?.code === "NOT_FOUND") return <NotFoundPage href={VERIFY} label={t("backToVerify")} />;
  if (!state.data.data) { // the page keeps its one heading while it loads or fails
    return (
      <>
        <PageHeader title={t("toReview")} back={{ href: VERIFY, label: t("backToVerify") }} />
        <Loaded from={state.data}>{() => null}</Loaded>
      </>
    );
  }
  return <Review state={state} loaded={state.data.data} />;
}
