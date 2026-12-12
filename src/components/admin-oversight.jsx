"use client";

import { useState } from "react";
import { Empty, Field, Form, Loaded, Pager, Panel, Select } from "@/components/parts";
import { NoCampaignYet } from "@/components/no-campaign";
import { placeKey } from "@/components/prayer-states";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";
import { withLinks } from "@/lib/links";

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
  if (!cycle) return <NoCampaignYet />;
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
      <Loaded from={open} empty={t("noReviews")}>{(list) => <ul className="divide-y">{withLinks(list, "recordId").map((r) => <ReviewCard key={r._id} review={r} done={open.reload} />)}</ul>}</Loaded>
    </Panel>
  );
}

const AUDIT_ROLES = ["ADMIN", "MENTOR", "PARTICIPANT", "SYSTEM"];
const AUDIT_OUTCOMES = ["OK", "REFUSED"];
const ACTION_PATTERN = /^[A-Z_]{1,60}$/;

/** The query for one page of the log: only the filters that are set, and only well-formed ones. */
function auditQuery(page, { action, actorRole, outcome }) {
  const query = new URLSearchParams({ page: String(page) });
  const typed = action.trim().toUpperCase();
  if (ACTION_PATTERN.test(typed)) query.set("action", typed);
  if (actorRole) query.set("actorRole", actorRole);
  if (outcome) query.set("outcome", outcome);
  return query.toString();
}

/** The action is applied on Enter or on leaving the box, so typing does not fetch on every key. */
function AuditFilters({ filters, change }) {
  const { t } = useText();
  const [typed, setTyped] = useState(filters.action);
  const set = (key) => (e) => change({ ...filters, [key]: e.target.value });
  const apply = () => typed !== filters.action && change({ ...filters, action: typed });
  const onKeyDown = (e) => { if (e.key === "Enter") apply(); };
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Field label={t("auditAction")} name="action" value={typed} onChange={(e) => setTyped(e.target.value)} onBlur={apply} onKeyDown={onKeyDown}
        placeholder="MENTOR_AUTHORIZED" autoComplete="off" autoCapitalize="characters" spellCheck={false} />
      <Select label={t("auditActor")} value={filters.actorRole} onChange={set("actorRole")}>
        <option value="">{t("filterAll")}</option>
        {AUDIT_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
      </Select>
      <Select label={t("auditOutcome")} value={filters.outcome} onChange={set("outcome")}>
        <option value="">{t("filterAll")}</option>
        {AUDIT_OUTCOMES.map((o) => <option key={o} value={o}>{o}</option>)}
      </Select>
    </div>
  );
}

export function AuditLog() {
  const { t, time } = useText();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ action: "", actorRole: "", outcome: "" });
  const query = auditQuery(page, filters);
  const log = useLoad(`audit|${query}`, () => api.page(`/admin/audit?${query}`));
  const change = (next) => { setFilters(next); setPage(1); };
  return (
    <Panel title={t("auditLog")}>
      <AuditFilters filters={filters} change={change} />
      <Loaded from={log}>{({ data, meta }) => (
        <>
          {data.length === 0 && <Empty>{t("auditNothing")}</Empty>}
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
