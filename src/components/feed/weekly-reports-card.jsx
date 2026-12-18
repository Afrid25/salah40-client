"use client";

import { WeeklyReportsSkeleton } from "@/components/feed/feed-skeletons";
import { Loaded, Panel } from "@/components/parts";
import { ReportDownload } from "@/components/report/report-download";
import { api } from "@/lib/api";
import { formatBnRange } from "@/lib/bangla";
import { useLoad, useText } from "@/lib/hooks";

/** Published weekly reports for mentors: read and download only. The server refuses anyone else. */
export function WeeklyReportsCard() {
  const { t } = useText();
  const reports = useLoad("feed-weekly-reports", () => api.get("/weekly-reports"));
  if (!reports.loading && !reports.error && reports.data?.length === 0) return null;
  return (
    <Panel title={t("weeklyReport")}>
      <Loaded from={reports} loading={<WeeklyReportsSkeleton />}>{(rows) => (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li key={r._id} className="grid gap-2 rounded-xl border bg-card p-3">
              <p className="leading-relaxed font-semibold">{t("weeklyReport")} · {formatBnRange(r.startDate, r.endDate)}</p>
              <ReportDownload report={r} />
            </li>
          ))}
        </ul>
      )}</Loaded>
    </Panel>
  );
}
