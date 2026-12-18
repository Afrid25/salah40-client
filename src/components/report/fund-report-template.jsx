import { REPORT_GREEN, ReportShell, reportCell } from "@/components/report/report-shell";
import { toBnDigits } from "@/lib/bangla";
import { ROWS_PER_PAGE, paginate, rangeLine, reportRow, reportTitle, totalLines } from "@/lib/fund-report";

const COLUMNS = [["ক্রম", "10%"], ["তারিখ", "17%"], ["নাম", "28%"], ["বিবরণ", "45%"]];

function FundReportPage({ title, dateLine, rows, firstNumber, totals, hasEnded }) {
  return (
    <ReportShell data-report-page headerSrc="/reports/report-header-top.png" headerHeight={268} title={title} dateLine={dateLine}>
      <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
        <colgroup>{COLUMNS.map(([name, width]) => <col key={name} style={{ width }} />)}</colgroup>
        <thead>
          <tr>{COLUMNS.map(([name]) => <th key={name} style={{ ...reportCell, background: REPORT_GREEN, color: "#fff", textAlign: "center", borderColor: REPORT_GREEN }}>{name}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={firstNumber + i}>
              <td style={{ ...reportCell, background: "#dff3e3", textAlign: "center" }}>{toBnDigits(firstNumber + i)}</td>
              <td style={{ ...reportCell, background: "#fff", textAlign: "center" }}>{row.date}</td>
              <td style={{ ...reportCell, background: "#fff" }}>{toBnDigits(row.name)}</td>
              <td style={{ ...reportCell, background: "#fff" }}>{toBnDigits(row.description)}</td>
            </tr>
          ))}
        </tbody>
        {hasEnded && (
          <tfoot>
            {totalLines(totals).map((line) => <tr key={line}><td colSpan={COLUMNS.length} style={{ ...reportCell, background: "#fff6dc", textAlign: "right" }}>{line}</td></tr>)}
          </tfoot>
        )}
      </table>
    </ReportShell>
  );
}

/**
 * The fund report: the gifts the server counted (oldest day first, unknown days last), in pages of {ROWS_PER_PAGE} rows with the banner and
 * column titles repeated, and the totals under the last page. `data` is the server's `{ entries, totals }`.
 */
export function FundReportTemplate({ data, fund, range }) {
  const rows = data.entries.map(reportRow);
  const pages = paginate(rows, ROWS_PER_PAGE);
  const title = reportTitle(fund);
  const dateLine = rangeLine(range);
  return (
    <div style={{ display: "grid", gap: 40 }}>
      {pages.map((pageRows, i) => (
        <FundReportPage key={i} title={title} dateLine={dateLine} rows={pageRows} firstNumber={i * ROWS_PER_PAGE + 1} totals={data.totals} hasEnded={i === pages.length - 1} />
      ))}
    </div>
  );
}
