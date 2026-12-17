import { formatBnRange, toBnDigits } from "@/lib/bangla";

export const REPORT_WIDTH = 1086;
const GREEN = "#0f5a2a";
const BORDER = "1px solid #c3c9d0";
const cell = { border: BORDER, padding: "14px 18px", fontSize: 24, fontWeight: 700, lineHeight: 1.5, color: "#0b1b3a", overflowWrap: "anywhere" };

/**
 * The weekly report as one fixed 1086px picture: banner, date, table, footer. It is drawn at full size
 * and scaled down for a preview; the PNG and PDF are taken from this same markup.
 */
export function WeeklyReportTemplate({ report }) {
  return (
    <div style={{ width: REPORT_WIDTH, background: "linear-gradient(180deg, #e8f6fd, #cae6fc)", fontFamily: "var(--font-bengali), sans-serif", fontWeight: 700 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/reports/report-header.png" alt="" width={REPORT_WIDTH} height={430} style={{ display: "block" }} />
      <div style={{ display: "flex", justifyContent: "center", padding: "22px 40px 18px" }}>
        <p style={{ margin: 0, background: "#0b1b3a", color: "#fff", borderRadius: 999, padding: "10px 36px", fontSize: 26, fontWeight: 700, lineHeight: 1.5 }}>
          তারিখ: {formatBnRange(report.startDate, report.endDate)}
        </p>
      </div>
      <div style={{ margin: "0 40px 28px", borderRadius: 20, overflow: "hidden", border: BORDER, background: "#fff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
          <colgroup><col style={{ width: "12%" }} /><col style={{ width: "53%" }} /><col style={{ width: "35%" }} /></colgroup>
          <thead>
            <tr>{["ক্রম", "নাম", "বিবরণ"].map((h) => <th key={h} style={{ ...cell, background: GREEN, color: "#fff", textAlign: "center", borderColor: GREEN }}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {report.items.map((item, i) => (
              <tr key={i}>
                <td style={{ ...cell, background: "#dff3e3", textAlign: "center" }}>{toBnDigits(i + 1)}</td>
                <td style={{ ...cell, background: "#fff" }}>{toBnDigits(item.name)}</td>
                <td style={{ ...cell, background: "#fff" }}>{toBnDigits(item.description)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/reports/report-footer.png" alt="" width={REPORT_WIDTH} height={268} style={{ display: "block" }} />
    </div>
  );
}
