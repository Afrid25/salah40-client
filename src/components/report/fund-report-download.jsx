"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { FileDown, ImageDown } from "lucide-react";
import { FundReportTemplate } from "@/components/report/fund-report-template";
import { ErrorNote, Field, Modal, Select } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { FUNDS, reportQuery } from "@/lib/fund-report";
import { useAction, useText } from "@/lib/hooks";
import { exportReport } from "@/lib/report-export";

const LABEL = { TABARRUK: "fundTabarruk", PRIZE: "fundPrize", BOTH: "fundReportBoth" };

/**
 * "Download report": a sheet that asks which fund, which days, and whether gifts with no day are kept, then fetches those gifts and draws the
 * report offscreen, only while it is being made, as a PNG or a PDF. Staff only: the server refuses a child. Nothing is stored.
 */
export function FundReportDownload({ size = "default" }) {
  const { t } = useText();
  const [isOpen, setOpen] = useState(false);
  const [options, setOptions] = useState({ fund: "BOTH", from: "", to: "", isUndatedIncluded: true });
  const [job, setJob] = useState(null);
  const [exportError, setExportError] = useState(null);
  const action = useAction();
  const nodeRef = useRef(null);
  const set = (patch) => setOptions((o) => ({ ...o, ...patch }));
  const make = useEffectEvent((current) => exportReport(nodeRef.current, `fund-report-${current.fund.toLowerCase()}`, current.kind));

  useEffect(() => {
    if (!job) return;
    let isCurrent = true;
    make(job).catch((e) => isCurrent && setExportError(e)).finally(() => isCurrent && setJob(null));
    return () => { isCurrent = false; };
  }, [job]);

  async function start(kind) {
    setExportError(null);
    await action.run(async () => {
      const data = await api.get(`/feed/funds/entries?${reportQuery(options)}`);
      if (data.entries.length === 0) throw Object.assign(new Error("nothing to report"), { code: "NOTHING_TO_REPORT" });
      setJob({ ...options, kind, data });
    });
  }

  const isBusy = action.busy || Boolean(job);
  return (
    <>
      <Button type="button" variant="outline" size={size} onClick={() => setOpen(true)}><FileDown aria-hidden="true" />{t("fundReport")}</Button>
      {isOpen && (
        <Modal title={t("fundReport")} help={t("fundReportPages")} close={() => setOpen(false)}>
          <Select label={t("fund")} value={options.fund} onChange={(e) => set({ fund: e.target.value })}>
            {[...FUNDS, "BOTH"].map((f) => <option key={f} value={f}>{t(LABEL[f])}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("from")} type="date" value={options.from} onChange={(e) => set({ from: e.target.value })} />
            <Field label={t("to")} type="date" value={options.to} onChange={(e) => set({ to: e.target.value })} />
          </div>
          <label className="flex min-h-11 items-center gap-3 text-sm leading-relaxed">
            <input type="checkbox" className="size-5" checked={options.isUndatedIncluded} onChange={(e) => set({ isUndatedIncluded: e.target.checked })} />{t("fundReportUndated")}
          </label>
          <ErrorNote error={action.error ?? exportError} />
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={isBusy} className="min-h-11" onClick={() => start("png")}><ImageDown aria-hidden="true" />{t("downloadPng")}</Button>
            <Button type="button" disabled={isBusy} className="min-h-11" onClick={() => start("pdf")}><FileDown aria-hidden="true" />{t("downloadPdf")}</Button>
          </div>
        </Modal>
      )}
      {job && <div aria-hidden="true" style={{ position: "fixed", left: -20000, top: 0 }}><div ref={nodeRef}><FundReportTemplate data={job.data} fund={job.fund} range={job} /></div></div>}
    </>
  );
}
