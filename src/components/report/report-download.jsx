"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { FileDown, ImageDown } from "lucide-react";
import { WeeklyReportTemplate } from "@/components/report/weekly-report-template";
import { ErrorNote } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { useText } from "@/lib/hooks";
import { exportReport } from "@/lib/report-export";

/**
 * PNG and PDF buttons. The picture is drawn offscreen at full size only while one is being made,
 * so a phone never holds it otherwise.
 */
export function ReportDownload({ report, size = "default" }) {
  const { t } = useText();
  const nodeRef = useRef(null);
  const [kind, setKind] = useState(null);
  const [error, setError] = useState(null);
  const make = useEffectEvent((which) => exportReport(nodeRef.current, `saptahik-hisab-${report.startDate}`, which));

  useEffect(() => {
    if (!kind) return;
    let isCurrent = true;
    make(kind).catch((e) => isCurrent && setError(e)).finally(() => isCurrent && setKind(null));
    return () => { isCurrent = false; };
  }, [kind]);

  const start = (which) => { setError(null); setKind(which); };
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size={size} disabled={Boolean(kind)} onClick={() => start("png")}><ImageDown aria-hidden="true" />{t("downloadPng")}</Button>
        <Button type="button" variant="outline" size={size} disabled={Boolean(kind)} onClick={() => start("pdf")}><FileDown aria-hidden="true" />{t("downloadPdf")}</Button>
      </div>
      <ErrorNote error={error} />
      {kind && <div aria-hidden="true" style={{ position: "fixed", left: -20000, top: 0 }}><div ref={nodeRef}><WeeklyReportTemplate report={report} /></div></div>}
    </div>
  );
}
