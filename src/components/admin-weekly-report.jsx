"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { ReportDownload } from "@/components/report/report-download";
import { REPORT_WIDTH, WeeklyReportTemplate } from "@/components/report/weekly-report-template";
import { ConfirmDialog, ErrorNote, Field, Loaded, Panel } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatBnRange } from "@/lib/bangla";
import { useAction, useLoad, useText } from "@/lib/hooks";

const NAME_MAX = 60;
const DESCRIPTION_MAX = 40;
const MAX_ROWS = 20;
const BLANK_ROW = { name: "", description: "" };
const blank = () => ({ startDate: "", endDate: "", items: [{ ...BLANK_ROW }], status: "draft" });

/** The report at a size that fits the screen. It is the same markup the download draws, only scaled. */
function ScaledPreview({ report }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const [fit, setFit] = useState({ scale: 1, height: 0 });
  useLayoutEffect(() => {
    const measure = () => {
      const scale = Math.min(1, outer.current.clientWidth / REPORT_WIDTH);
      setFit({ scale, height: inner.current.offsetHeight * scale });
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(outer.current);
    watcher.observe(inner.current);
    return () => watcher.disconnect();
  }, []);
  return (
    <div ref={outer} className="overflow-hidden rounded-xl border" style={{ height: fit.height }}>
      <div ref={inner} style={{ width: REPORT_WIDTH, transform: `scale(${fit.scale})`, transformOrigin: "top left" }}><WeeklyReportTemplate report={report} /></div>
    </div>
  );
}

function RowEditor({ row, index, count, onChange, onMove, onRemove }) {
  const { t } = useText();
  return (
    <li className="grid gap-2 rounded-xl border bg-card p-3">
      <Field label={`${index + 1}. ${t("reportRowName")}`} maxLength={NAME_MAX} value={row.name} onChange={(e) => onChange({ name: e.target.value })} />
      <Field label={t("reportRowDescription")} maxLength={DESCRIPTION_MAX} value={row.description} onChange={(e) => onChange({ description: e.target.value })} />
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="min-h-11" disabled={index === 0} aria-label={t("moveUp")} onClick={() => onMove(-1)}><ArrowUp aria-hidden="true" /></Button>
        <Button type="button" variant="outline" className="min-h-11" disabled={index === count - 1} aria-label={t("moveDown")} onClick={() => onMove(1)}><ArrowDown aria-hidden="true" /></Button>
        <Button type="button" variant="outline" className="min-h-11 text-destructive" disabled={count === 1} aria-label={t("removeRow")} onClick={onRemove}><X aria-hidden="true" /></Button>
      </div>
    </li>
  );
}

/** Create or change one report. Saving sends only the input; the picture is never stored. */
function ReportForm({ id, initial, onDone, onCancel }) {
  const { t } = useText();
  const action = useAction();
  const del = useAction();
  const [form, setForm] = useState(initial);
  const [isAsking, setAsking] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setRow = (i, patch) => set({ items: form.items.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
  const move = (i, by) => {
    const items = [...form.items];
    [items[i], items[i + by]] = [items[i + by], items[i]];
    set({ items });
  };
  const clean = { ...form, items: form.items.filter((r) => r.name.trim()).map((r) => ({ name: r.name.trim(), description: r.description.trim() })) };
  const isReady = Boolean(form.startDate && form.endDate && form.startDate <= form.endDate && clean.items.length > 0);
  const rangeError = form.startDate && form.endDate && form.startDate > form.endDate ? t("reportRangeError") : undefined;

  const save = (status) => action.run(async () => {
    const payload = { ...clean, status };
    await (id ? api.put(`/weekly-reports/${id}`, payload) : api.post("/weekly-reports", payload));
    onDone();
  });

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("reportStart")} type="date" value={form.startDate} onChange={(e) => set({ startDate: e.target.value })} />
        <Field label={t("reportEnd")} type="date" value={form.endDate} error={rangeError} onChange={(e) => set({ endDate: e.target.value })} />
      </div>
      <ul className="grid gap-3">
        {form.items.map((row, i) => <RowEditor key={i} row={row} index={i} count={form.items.length} onChange={(p) => setRow(i, p)} onMove={(by) => move(i, by)} onRemove={() => set({ items: form.items.filter((_, j) => j !== i) })} />)}
      </ul>
      <Button type="button" variant="outline" className="min-h-11" disabled={form.items.length >= MAX_ROWS} onClick={() => set({ items: [...form.items, { ...BLANK_ROW }] })}><Plus aria-hidden="true" />{t("addRow")}</Button>
      {isReady && <section className="grid gap-2"><h3 className="font-semibold">{t("reportPreview")}</h3><ScaledPreview report={clean} /></section>}
      <ErrorNote error={action.error} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="min-h-12" disabled={action.busy || !isReady} onClick={() => save("draft")}>{t("saveDraft")}</Button>
        <Button type="button" className="min-h-12" disabled={action.busy || !isReady} onClick={() => save("published")}>{t("publish")}</Button>
        {onCancel && <Button type="button" variant="ghost" className="min-h-12" onClick={onCancel}>{t("cancel")}</Button>}
        {id && <Button type="button" variant="outline" className="min-h-12 text-destructive" onClick={() => setAsking(true)}><Trash2 aria-hidden="true" />{t("delete")}</Button>}
      </div>
      {isReady && <ReportDownload report={clean} size="lg" />}
      {isAsking && <ConfirmDialog title={t("deleteReport")} help={t("deleteReportWarn")} confirmLabel={t("delete")} work={{ ...del, run: () => del.run(async () => { await api.delete(`/weekly-reports/${id}`); onDone(); }) }} close={() => setAsking(false)} />}
    </div>
  );
}

function ReportRow({ report, onEdit }) {
  const { t } = useText();
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3">
      <div className="grid gap-0.5">
        <p className="leading-relaxed font-semibold">{formatBnRange(report.startDate, report.endDate)}</p>
        <p className="text-sm text-muted-foreground">{t(report.status === "published" ? "reportPublished" : "reportDraft")}</p>
      </div>
      <Button variant="outline" className="min-h-11" onClick={() => onEdit(report)}><Pencil aria-hidden="true" />{t("edit")}</Button>
    </li>
  );
}

/** Admin → সাপ্তাহিক হিসাব: the list, and a form to create or change one. */
export function AdminWeeklyReport() {
  const { t } = useText();
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState(null); // null: the list; { id?, report }: the form
  const list = useLoad(`weekly-reports|${version}`, () => api.get("/weekly-reports"));
  const done = () => { setEditing(null); setVersion((v) => v + 1); };
  if (editing) {
    return <Panel title={t("weeklyReport")}><ReportForm id={editing.id} initial={editing.report} onDone={done} onCancel={() => setEditing(null)} /></Panel>;
  }
  return (
    <Panel title={t("weeklyReport")} action={<Button className="min-h-11" onClick={() => setEditing({ report: blank() })}><Plus aria-hidden="true" />{t("newReport")}</Button>}>
      <Loaded from={list} empty={t("noReports")}>{(rows) => <ul className="grid gap-3">{rows.map((r) => <ReportRow key={r._id} report={r} onEdit={(report) => setEditing({ id: report._id, report })} />)}</ul>}</Loaded>
    </Panel>
  );
}
