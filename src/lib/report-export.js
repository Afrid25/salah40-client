const PIXEL_RATIO = 2;
const PAGE_ATTRIBUTE = "data-report-page";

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

/**
 * Draws a report and downloads it, as PNG or PDF. A report is one page, or several (each marked `data-report-page`): a PDF holds every page,
 * and PNGs come one file per page (`name-1.png`, ...). The libraries load on first use. Nothing is stored.
 */
export async function exportReport(node, name, kind) {
  await ready(node);
  const { toPng } = await import("html-to-image");
  const options = { pixelRatio: PIXEL_RATIO, cacheBust: true };
  const marked = [...node.querySelectorAll(`[${PAGE_ATTRIBUTE}]`)];
  const pages = marked.length ? marked : [node];
  await toPng(pages[0], options); // the first pass warms the fonts and images the capture inlines
  const pictures = [];
  for (const page of pages) pictures.push({ png: await toPng(page, options), width: page.offsetWidth, height: page.offsetHeight });
  if (kind === "png") return pictures.forEach(({ png }, i) => save(png, pictures.length > 1 ? `${name}-${i + 1}.png` : `${name}.png`));
  const { jsPDF } = await import("jspdf");
  const [first, ...rest] = pictures;
  const pdf = new jsPDF({ orientation: first.width > first.height ? "l" : "p", unit: "px", format: [first.width, first.height], hotfixes: ["px_scaling"], compress: true });
  pdf.addImage(first.png, "PNG", 0, 0, first.width, first.height);
  for (const { png, width, height } of rest) {
    pdf.addPage([width, height], width > height ? "l" : "p");
    pdf.addImage(png, "PNG", 0, 0, width, height);
  }
  pdf.save(`${name}.pdf`);
}
