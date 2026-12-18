import { REPORT_GREEN, ReportShell, reportCell } from "@/components/report/report-shell";
import { formatBnRange, toBnDigits } from "@/lib/bangla";

export { REPORT_WIDTH } from "@/components/report/report-shell";

/** The weekly report: its own header picture, the date line, and a table of names and descriptions. */
export function WeeklyReportTemplate({ report }) {
  return (
    <ReportShell headerSrc="/reports/report-header.png" headerHeight={430} dateLine={`তারিখ: ${formatBnRange(report.startDate, report.endDate)}`}>
      <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
        <colgroup><col style={{ width: "12%" }} /><col style={{ width: "53%" }} /><col style={{ width: "35%" }} /></colgroup>
        <thead>
          <tr>{["ক্রম", "নাম", "বিবরণ"].map((h) => <th key={h} style={{ ...reportCell, background: REPORT_GREEN, color: "#fff", textAlign: "center", borderColor: REPORT_GREEN }}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {report.items.map((item, i) => (
            <tr key={i}>
              <td style={{ ...reportCell, background: "#dff3e3", textAlign: "center" }}>{toBnDigits(i + 1)}</td>
              <td style={{ ...reportCell, background: "#fff" }}>{toBnDigits(item.name)}</td>
              <td style={{ ...reportCell, background: "#fff" }}>{toBnDigits(item.description)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ReportShell>
  );
}
