const PIXEL_RATIO = 2;

/** Saves a blob or data URL under `name`. Nothing is uploaded. */
function save(href, name) {
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  link.click();
}

async function ready(node) {
  await document.fonts.ready;
  await Promise.all([...node.querySelectorAll("img")].map((img) => img.decode().catch(() => {})));
}

/** Draws `node` (the full-size template) and downloads it as a PNG or a one-page PDF. The libraries load on first use. */
export async function exportReport(node, report, kind) {
  await ready(node);
  const { toPng } = await import("html-to-image");
  const options = { pixelRatio: PIXEL_RATIO, cacheBust: true };
  await toPng(node, options); // the first pass warms the fonts and images the capture inlines
  const png = await toPng(node, options);
  const name = `saptahik-hisab-${report.startDate}`;
  if (kind === "png") return save(png, `${name}.png`);
  const { jsPDF } = await import("jspdf");
  const [width, height] = [node.offsetWidth, node.offsetHeight];
  const pdf = new jsPDF({ orientation: width > height ? "l" : "p", unit: "px", format: [width, height], hotfixes: ["px_scaling"], compress: true });
  pdf.addImage(png, "PNG", 0, 0, width, height);
  pdf.save(`${name}.pdf`);
}
