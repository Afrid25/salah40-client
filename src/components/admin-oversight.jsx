"use client";

import { useState } from "react";
import { Empty, Field, Form, Loaded, Pager, Panel } from "@/components/parts";
import { placeKey } from "@/components/prayer-states";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

const OUTCOMES = ["UPHELD", "UNCLEAR", "WRONG"];

function RecordLine({ record }) {
  const { t, day } = useText();
  return <p className="leading-relaxed font-medium">{t(record.prayer)} · {day(record.date)} · {t(placeKey(record))}</p>;
}

function SpotCheckItem({ record }) {
  const { t } = useText();
  const action = useAction();
  const [isFlagged, setFlagged] = useState(false);
  return (
    <li className="grid gap-2 py-3">
      <RecordLine record={record} />
      {isFlagged ? <Badge variant="secondary">{t("flagged")}</Badge> : (
        <details>
          <summary className="min-h-11 cursor-pointer content-center">{t("flag")}</summary>
          <Form action={action} submitLabel={t("flag")} onSubmit={async (v) => { await api.post(`/admin/records/${record._id}/flag`, v); setFlagged(true); }}>
            <Field label={t("reason")} name="reason" minLength={3} required />
          </Form>
        </details>
      )}
    </li>
  );
}

export function SpotCheck({ cycle }) {
  const { t } = useText();
  if (!cycle) return <Empty>{t("noCampaign")}</Empty>;
  return <Panel title={t("spotCheck")}><SpotCheckList cycleId={cycle._id} /></Panel>;
}

function SpotCheckList({ cycleId }) {
  const sample = useLoad(`spot|${cycleId}`, () => api.get(`/admin/cycles/${cycleId}/spot-check`));
  return <Loaded from={sample}>{(list) => <ul className="divide-y">{list.map((r) => <SpotCheckItem key={r._id} record={r} />)}</ul>}</Loaded>;
}

function ReviewCard({ review, done }) {
  const { t } = useText();
  const action = useAction();
  async function decide({ outcome, reason }) {
    if (outcome === "WRONG") {
      await api.post(`/admin/records/${review.recordId._id}/correct`, { action: "VOID", reason }).catch((error) => {
        if (error.code !== "NOT_FOUND") throw error; // voided by an earlier try that stopped half-way
      });
    }
    await api.post(`/admin/reviews/${review._id}/decide`, { outcome, reason });
    done();
  }
  return (
    <li className="grid gap-3 py-3">
      <RecordLine record={review.recordId} />
      <p className="leading-relaxed text-muted-foreground">{review.flagReason}</p>
      <Form action={action} submitLabel={t("confirm")} onSubmit={decide}>
        <fieldset className="flex flex-wrap gap-x-4">
          {OUTCOMES.map((o) => (
            <label key={o} className="flex min-h-11 items-center gap-2"><input type="radio" name="outcome" value={o} required className="size-5" />{t(o)}{o === "WRONG" && ` (${t("voidRecord")})`}</label>
          ))}
        </fieldset>
        <Field label={t("reason")} name="reason" minLength={3} required />
      </Form>
    </li>
  );
}

export function Reviews() {
  const { t } = useText();
  const open = useLoad("reviews", () => api.get("/admin/reviews"));
  return (
    <Panel title={t("openReviews")}>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("correctionsHelp")}</p>
      <Loaded from={open} empty={t("noReviews")}>{(list) => <ul className="divide-y">{list.map((r) => <ReviewCard key={r._id} review={r} done={open.reload} />)}</ul>}</Loaded>
    </Panel>
  );
}

export function AuditLog() {
  const { t, time } = useText();
  const [page, setPage] = useState(1);
  const log = useLoad(`audit|${page}`, () => api.page(`/admin/audit?page=${page}`));
  return (
    <Panel title={t("auditLog")}>
      <Loaded from={log}>{({ data, meta }) => (
        <>
          <ul className="divide-y text-sm">
            {data.map((a) => (
              <li key={a._id} className="py-2 leading-relaxed md:flex md:justify-between md:gap-4">
                <span className="font-mono break-all">{a.action} {a.outcome === "REFUSED" && <Badge variant="destructive">REFUSED</Badge>}</span>
                <span className="block text-muted-foreground">{time(a.createdAt)} · {a.actorRole}{a.reason && ` · ${a.reason}`}</span>
              </li>
            ))}
          </ul>
          <Pager meta={meta} page={page} setPage={setPage} />
        </>
      )}</Loaded>
    </Panel>
  );
}
