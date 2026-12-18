export const REPORT_WIDTH = 1086;
export const REPORT_GREEN = "#0f5a2a";
export const REPORT_BORDER = "1px solid #c3c9d0";
export const reportCell = { border: REPORT_BORDER, padding: "14px 18px", fontSize: 24, fontWeight: 700, lineHeight: 1.5, color: "#0b1b3a", overflowWrap: "anywhere" };

const pill = { margin: 0, background: "#0b1b3a", color: "#fff", borderRadius: 999, padding: "10px 36px", fontSize: 26, fontWeight: 700, lineHeight: 1.5 };
const GOLD = "#f2c14e";

function Pill({ padding, children, style }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding }}>
      <p style={{ ...pill, ...style }}>{children}</p>
    </div>
  );
}

/**
 * The frame every report shares, as one fixed 1086px picture: a header image, an optional title pill and date line, the table, and the
 * footer image. It is drawn at full size and scaled down for a preview; the PNG and PDF are taken from this same markup.
 */
export function ReportShell({ headerSrc, headerHeight, title, dateLine, children, ...rest }) {
  return (
    <div {...rest} style={{ width: REPORT_WIDTH, background: "linear-gradient(180deg, #e8f6fd, #cae6fc)", fontFamily: "var(--font-bengali), sans-serif", fontWeight: 700 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={headerSrc} alt="" width={REPORT_WIDTH} height={headerHeight} style={{ display: "block" }} />
      {title && <Pill padding="26px 40px 0" style={{ color: GOLD, border: `3px solid ${GOLD}`, padding: "12px 56px", fontSize: 34 }}>{title}</Pill>}
      {dateLine && <Pill padding="22px 40px 18px">{dateLine}</Pill>}
      {!dateLine && title && <div style={{ height: 22 }} />}
      <div style={{ margin: "0 40px 28px", borderRadius: 20, overflow: "hidden", border: REPORT_BORDER, background: "#fff" }}>{children}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/reports/report-footer.png" alt="" width={REPORT_WIDTH} height={268} style={{ display: "block" }} />
    </div>
  );
}
