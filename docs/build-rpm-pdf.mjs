import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MD_PATH = path.join(__dirname, "RPM-Peluang-Undian-Kantin.md");
const PDF_PATH = path.join(__dirname, "RPM-Peluang-Undian-Kantin.pdf");
const LOGO_PATH = "/Users/fakhri246/project/assets/logo_albayan.png";
const KATEX_DIST = "/Users/fakhri246/project/matematika/supermath/node_modules/katex/dist";
const CHROME_PATH =
  process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderInline(raw) {
  const placeholders = [];
  let text = raw.replace(/\$([^$\n]+?)\$/g, (_, math) => {
    const idx = placeholders.length;
    placeholders.push(`<span class="math-inline" data-tex="${escapeHtml(math.trim())}"></span>`);
    return `\u0000M${idx}\u0000`;
  });

  text = text.replace(/<br\s*\/?>/gi, "\u0000BR\u0000");
  text = escapeHtml(text);
  text = text.replaceAll("\u0000BR\u0000", "<br />");
  text = text.replace(/`([^`]+)`/g, (_, code) => {
    if (/^_+$/.test(code.trim())) {
      const ch = Math.max(8, Math.min(44, Math.round(code.length * 0.72)));
      return `<span class="blank-line" style="min-width:${ch}ch"></span>`;
    }
    if (/^_+%$/.test(code.trim())) {
      return `<span class="nw"><span class="blank-line" style="min-width:6ch"></span>%</span>`;
    }
    if (/^\[.*\]$/.test(code.trim())) {
      const inner = code.trim().slice(1, -1).trim();
      if (/^_+$/.test(inner)) return `<span class="slot-box"></span>`;
      return `<span class="choice-pill">${inner}</span>`;
    }
    if (/^X-_+$/.test(code.trim())) {
      return `X-<span class="blank-line" style="min-width:5ch"></span>`;
    }
    return `<code>${code}</code>`;
  });
  text = text.replace(/Orang (\d+) <span class="slot-box"><\/span>/g, '<span class="nw">Orang $1 <span class="slot-box"></span></span>');
  text = text.replace(/\*\*((?:[^*]|\*(?!\*))+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");

  // Bungkus tanda baca menempel setelah math inline agar anti-yatim
  text = text.replace(/\u0000M(\d+)\u0000([.,;:!?)]?)/g, (_, idx, punct) => {
    const node = placeholders[Number(idx)];
    return punct ? `<span class="nw">${node}${punct}</span>` : node;
  });

  return text;
}

function parseTable(lines, startIdx) {
  const rows = [];
  let i = startIdx;
  while (i < lines.length && lines[i].trim().startsWith("|")) {
    const cells = lines[i]
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
    rows.push(cells);
    i += 1;
  }
  if (rows.length < 2) return { html: "", nextIdx: i };
  const header = rows[0];
  const body = rows.slice(2);
  const headHtml = `<thead><tr>${header.map((c) => `<th>${renderInline(c)}</th>`).join("")}</tr></thead>`;
  const bodyHtml = `<tbody>${body
    .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join("")}</tr>`)
    .join("")}</tbody>`;
  return { html: `<table>${headHtml}${bodyHtml}</table>`, nextIdx: i };
}

function renderVoucherFigureHtml() {
  // Ilustrasi vektor SVG murni 15 kupon voucher (0 <pattern>, 0 <clipPath>, ramah cetak & Apple Preview)
  const ticketPath = (x, y, w, h, r) =>
    [
      `M ${x + r} ${y}`,
      `L ${x + w - r} ${y}`,
      `A ${r} ${r} 0 0 0 ${x + w} ${y + r}`,
      `L ${x + w} ${y + h / 2 - r}`,
      `A ${r} ${r} 0 0 0 ${x + w} ${y + h / 2 + r}`,
      `L ${x + w} ${y + h - r}`,
      `A ${r} ${r} 0 0 0 ${x + w - r} ${y + h}`,
      `L ${x + r} ${y + h}`,
      `A ${r} ${r} 0 0 0 ${x} ${y + h - r}`,
      `L ${x} ${y + h / 2 + r}`,
      `A ${r} ${r} 0 0 0 ${x} ${y + h / 2 - r}`,
      `L ${x} ${y + r}`,
      `A ${r} ${r} 0 0 0 ${x + r} ${y} Z`,
    ].join(" ");

  const drawTicket = (x, y, line1, line2, fill, stroke, textColor) => {
    const w = 96;
    const h = 44;
    const r = 4.2;
    const label = line1
      ? `<text x="${x + w / 2}" y="${y + 19.5}" text-anchor="middle" font-size="9.2" font-weight="700" fill="${textColor}">${line1}</text>
         <text x="${x + w / 2}" y="${y + 31.5}" text-anchor="middle" font-size="8.6" font-weight="600" fill="${textColor}">${line2}</text>`
      : "";
    return `<g>
      <path d="${ticketPath(x, y, w, h, r)}" fill="${fill}" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round" />
      <line x1="${x + 9}" y1="${y + 7}" x2="${x + 9}" y2="${y + h - 7}" stroke="${stroke}" stroke-width="0.7" stroke-dasharray="2.2 2.2" opacity="0.4" />
      <line x1="${x + w - 9}" y1="${y + 7}" x2="${x + w - 9}" y2="${y + h - 7}" stroke="${stroke}" stroke-width="0.7" stroke-dasharray="2.2 2.2" opacity="0.4" />
      ${label}
    </g>`;
  };

  const parts = [];
  // Kelompok 1: 6 Minuman Gratis (2 x 3)
  const g1x = 12;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      parts.push(
        drawTicket(g1x + col * 102, 22 + row * 49, "Minuman", "Gratis", "#eef5f8", "#1e4e68", "#102a43"),
      );
    }
  }
  // Kelompok 2: 4 Makanan Gratis (2 x 2, terpusat vertikal)
  const g2x = 248;
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      parts.push(
        drawTicket(g2x + col * 102, 46 + row * 49, "Makanan", "Gratis", "#fbf3e4", "#9a6315", "#5a3204"),
      );
    }
  }
  // Kelompok 3: 5 Kertas Kosong (2 + 2 + 1 terpusat)
  const g3x = 484;
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      parts.push(drawTicket(g3x + col * 102, 22 + row * 49, "", "", "#f3eee8", "#64748b", "#334155"));
    }
  }
  parts.push(drawTicket(g3x + 51, 22 + 2 * 49, "", "", "#f3eee8", "#64748b", "#334155"));

  // Pill label jumlah kertas (ramah cetak warna & B&W)
  const drawPill = (cx, text) =>
    `<g>
      <rect x="${cx - 42}" y="176" width="84" height="22" rx="6" fill="#fef08a" stroke="#a16207" stroke-width="1.1" />
      <text x="${cx}" y="190.5" text-anchor="middle" font-size="10.2" font-weight="700" fill="#1e293b">${text}</text>
    </g>`;

  parts.push(drawPill(g1x + 99, "6 kertas"));
  parts.push(drawPill(g2x + 99, "4 kertas"));
  parts.push(drawPill(g3x + 99, "5 kertas"));

  return `<figure class="voucher-figure">
    <svg viewBox="0 0 694 204" width="100%" role="img" aria-label="Ilustrasi 15 kertas dalam kotak undian: 6 Minuman Gratis, 4 Makanan Gratis, dan 5 Kertas Kosong">
      <text x="347" y="13" text-anchor="middle" font-size="11.2" font-weight="800" fill="#1e3a5f">Jumlah Kertas di dalam Kotak Undian (Total 15 Kertas)</text>
      ${parts.join("\n")}
    </svg>
  </figure>`;
}

function parseMarkdownSection(mdText) {
  const lines = mdText.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || trimmed === "---") {
      i += 1;
      continue;
    }

    if (trimmed === ":::voucher-figure:::") {
      out.push(renderVoucherFigureHtml());
      i += 1;
      continue;
    }

    // Two-column container :::cols-2 ... :::
    if (trimmed === ":::cols-2") {
      const cols = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ":::") {
        if (lines[i].trim() === ":::col") {
          const colLines = [];
          i += 1;
          while (i < lines.length && lines[i].trim() !== ":::") {
            colLines.push(lines[i]);
            i += 1;
          }
          i += 1; // skip closing ::: of col
          cols.push(`<div class="col-card">${parseMarkdownSection(colLines.join("\n"))}</div>`);
        } else {
          i += 1;
        }
      }
      i += 1; // skip closing ::: of cols-2
      out.push(`<div class="cols-2">${cols.join("")}</div>`);
      continue;
    }

    // Display math $$ ... $$
    if (trimmed.startsWith("$$")) {
      let mathLines = [];
      if (trimmed.length > 4 && trimmed.endsWith("$$")) {
        mathLines = [trimmed.slice(2, -2).trim()];
        i += 1;
      } else {
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith("$$")) {
          mathLines.push(lines[i]);
          i += 1;
        }
        i += 1;
      }
      out.push(`<div class="math-block" data-tex="${escapeHtml(mathLines.join("\n").trim())}"></div>`);
      continue;
    }

    // Ruang tulis tangan eksplisit untuk LKPD
    const spaceMatch = trimmed.match(/^\*\(Ruang tulis tangan[^—]*—\s*±([\d,]+)\s*cm\)\*$/i);
    if (spaceMatch) {
      const cm = Number.parseFloat(spaceMatch[1].replace(",", "."));
      const mm = Math.round(cm * 10);
      out.push(`<div class="write-box" style="min-height:${mm}mm"></div>`);
      i += 1;
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      out.push(`<h${level}>${renderInline(hMatch[2])}</h${level}>`);
      i += 1;
      continue;
    }

    // Blockquote callout
    if (trimmed.startsWith(">")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      out.push(`<div class="callout-box">${parseMarkdownSection(qLines.join("\n"))}</div>`);
      continue;
    }

    // Table
    if (trimmed.startsWith("|")) {
      const tbl = parseTable(lines, i);
      out.push(tbl.html);
      i = tbl.nextIdx;
      continue;
    }

    // Unordered list (supports indented nested list or display math inside item)
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const itemLines = [lines[i].trim().replace(/^[-*]\s+/, "")];
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() !== "" &&
          !/^[-*]\s+/.test(lines[i].trim()) &&
          !/^#{1,4}\s+/.test(lines[i].trim()) &&
          !lines[i].trim().startsWith("|") &&
          !lines[i].trim().startsWith(">") &&
          lines[i].trim() !== "---"
        ) {
          itemLines.push(lines[i]);
          i += 1;
        }
        items.push(`<li>${renderListItemBody(itemLines)}</li>`);
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const itemLines = [lines[i].trim().replace(/^\d+\.\s+/, "")];
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() !== "" &&
          !/^\d+\.\s+/.test(lines[i].trim()) &&
          !/^#{1,4}\s+/.test(lines[i].trim()) &&
          !lines[i].trim().startsWith("|") &&
          !lines[i].trim().startsWith(">") &&
          lines[i].trim() !== "---"
        ) {
          itemLines.push(lines[i]);
          i += 1;
        }
        items.push(`<li>${renderListItemBody(itemLines)}</li>`);
      }
      out.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph
    const pLines = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,4}\s+|[-*]\s+|\d+\.\s+|\||>|\$\$|---)/.test(lines[i].trim())
    ) {
      pLines.push(lines[i].trim());
      i += 1;
    }
    out.push(`<p>${renderInline(pLines.join(" "))}</p>`);
  }

  return out.join("\n");
}

function renderListItemBody(itemLines) {
  if (itemLines.length === 1) return renderInline(itemLines[0]);
  const first = itemLines[0];
  const rest = itemLines
    .slice(1)
    .map((l) => l.replace(/^ {2,4}/, ""))
    .join("\n");
  const hasBlock = /(^|\n)(\$\$|\d+\.\s+|[-*]\s+|\*\(Ruang tulis|[a-z]\)\s+)/m.test(rest);
  if (!hasBlock) return renderInline(`${first} ${rest.replace(/\n+/g, " ")}`);
  // Handle sub-lines like "a) ..." and "b) ..." nicely
  const formattedRest = rest
    .split("\n")
    .map((line) => (/^[a-z]\)\s+/.test(line.trim()) ? `- ${line.trim()}` : line))
    .join("\n");
  return `<div>${renderInline(first)}</div>${parseMarkdownSection(formattedRest)}`;
}

function splitTopSections(md) {
  const parts = md.split(/\n(?=## )/);
  const intro = parts[0] || "";
  const sections = parts.slice(1).map((raw) => {
    const title = raw.split("\n")[0].replace(/^##\s+/, "").trim();
    const body = raw.split("\n").slice(1).join("\n");
    return { title, body };
  });
  return { intro, sections };
}

function buildHtmlDocument(mdText) {
  const { sections } = splitTopSections(mdText);
  const logoDataUri = fs.existsSync(LOGO_PATH)
    ? `data:image/png;base64,${fs.readFileSync(LOGO_PATH).toString("base64")}`
    : "";

  const katexCssUrl = pathToFileURL(path.join(KATEX_DIST, "katex.min.css")).href;
  const katexJsUrl = pathToFileURL(path.join(KATEX_DIST, "katex.min.js")).href;

  const mainSections = [];
  let lkpdSection = null;
  let kunciSection = null;

  for (const sec of sections) {
    if (sec.title.startsWith("Lampiran 1")) {
      lkpdSection = sec;
    } else if (sec.title.startsWith("Lampiran 2")) {
      kunciSection = sec;
    } else {
      mainSections.push(sec);
    }
  }

  const mainHtml = mainSections
    .map((sec) => {
      let cls = "doc-section";
      if (sec.title.startsWith("Identitas")) cls += " sec-identitas";
      else if (sec.title.startsWith("C. Pengalaman")) cls += " sec-pengalaman";
      else if (sec.title.startsWith("D. Asesmen")) cls += " sec-asesmen";
      else if (sec.title.startsWith("Pengesahan")) cls += " sec-pengesahan";
      return `<section class="${cls}">
        <h2 class="sec-heading">${renderInline(sec.title)}</h2>
        ${parseMarkdownSection(sec.body)}
      </section>`;
    })
    .join("\n");

  const lkpdHtml = lkpdSection
    ? `<section class="lkpd-page">
        <div class="lkpd-header">
          ${logoDataUri ? `<img class="lkpd-logo" src="${logoDataUri}" alt="Logo SMA Al Bayan Putri" />` : ""}
          <div class="lkpd-title-wrap">
            <p class="lkpd-school">SMA PESANTREN UNGGUL AL BAYAN PUTRI GOALPARA</p>
            <h2 class="lkpd-title">LEMBAR KERJA PESERTA DIDIK (LKPD) — UNDIAN KANTIN SEKOLAH</h2>
            <p class="lkpd-sub">Matematika Umum Kelas X (Fase E) · Peluang Kejadian Majemuk Bertingkat · Waktu: 65 Menit</p>
          </div>
        </div>
        ${parseMarkdownSection(
          lkpdSection.body
            .replace(/^### LEMBAR KERJA.*\n/m, "")
            .replace(/^\*\*Mata Pelajaran\*\*.*\n/m, ""),
        )}
      </section>`
    : "";

  const kunciHtml = kunciSection
    ? `<section class="kunci-page">
        <h2 class="sec-heading">${renderInline(kunciSection.title)}</h2>
        ${parseMarkdownSection(kunciSection.body)}
      </section>`
    : "";

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>RPM — Undian Kantin Sekolah (Peluang Kejadian Majemuk)</title>
  <link rel="stylesheet" href="${katexCssUrl}" />
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 13mm 14mm 13mm;
      @top-left {
        content: "RPM Matematika Umum Kelas X · Undian Kantin Sekolah";
        font-family: "Helvetica Neue", Arial, sans-serif;
        font-size: 7.5pt;
        color: #5b697c;
      }
      @top-right {
        content: "SMA PU Al Bayan Putri Goalpara";
        font-family: "Helvetica Neue", Arial, sans-serif;
        font-size: 7.5pt;
        color: #5b697c;
      }
      @bottom-left {
        content: "Kurikulum Merdeka · Pembelajaran Mendalam (1 Pertemuan / 2 JP)";
        font-family: "Helvetica Neue", Arial, sans-serif;
        font-size: 7.5pt;
        color: #5b697c;
      }
      @bottom-right {
        content: "Hal. " counter(page) " / " counter(pages);
        font-family: "Helvetica Neue", Arial, sans-serif;
        font-size: 7.5pt;
        font-weight: 600;
        color: #1e3a5f;
      }
    }
    @page :first {
      @top-left { content: none; }
      @top-right { content: none; }
    }
    @page lkpd {
      margin: 10mm 12mm 10mm 12mm;
      @top-left { content: none; }
      @top-right { content: none; }
      @bottom-left {
        content: "LKPD Kelompok — Siap Fotokopi (1 Lembar A4)";
        font-family: "Helvetica Neue", Arial, sans-serif;
        font-size: 7.5pt;
        color: #5b697c;
      }
      @bottom-right {
        content: "Matematika Umum Kelas X · Al Bayan Putri";
        font-family: "Helvetica Neue", Arial, sans-serif;
        font-size: 7.5pt;
        color: #5b697c;
      }
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: #111827;
      font-family: "Helvetica Neue", "Segoe UI", Arial, sans-serif;
      font-size: 9.2pt;
      line-height: 1.42;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .nw { white-space: nowrap; }

    /* Kop Resmi Halaman 1 */
    .kop {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-bottom: 8px;
      margin-bottom: 10px;
      border-bottom: 2.2px solid #1e3a5f;
    }
    .kop-logo {
      width: 48px;
      height: 48px;
      object-fit: contain;
      flex-shrink: 0;
    }
    .kop-text { flex: 1; }
    .kop-yayasan {
      margin: 0;
      font-size: 8pt;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: #334e68;
      text-transform: uppercase;
    }
    .kop-judul {
      margin: 1px 0 2px;
      font-size: 13.5pt;
      font-weight: 800;
      color: #1e3a5f;
      letter-spacing: -0.01em;
    }
    .kop-sub {
      margin: 0;
      font-size: 9pt;
      font-weight: 600;
      color: #334155;
    }

    h2.sec-heading {
      margin: 10px 0 5px;
      padding: 3.5px 8px;
      font-size: 10pt;
      font-weight: 700;
      color: #ffffff;
      background: #1e3a5f;
      border-radius: 3px;
      break-after: avoid;
      page-break-after: avoid;
    }
    h3 {
      margin: 7px 0 3px;
      font-size: 9.3pt;
      font-weight: 700;
      color: #1e3a5f;
      break-after: avoid;
      page-break-after: avoid;
    }
    h4 {
      margin: 6px 0 3px;
      font-size: 9pt;
      font-weight: 700;
      color: #1e3a5f;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 2px;
      break-after: avoid;
    }
    p { margin: 0 0 4.5px; text-align: left; }
    ul, ol { margin: 2px 0 5px; padding-left: 17px; }
    li { margin-bottom: 2.5px; }
    code {
      font-family: "Menlo", "JetBrains Mono", monospace;
      font-size: 8.3pt;
      background: #f1f5f9;
      padding: 0.5px 3.5px;
      border-radius: 3px;
      color: #0f172a;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 4px 0 7px;
      font-size: 8.6pt;
    }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    th, td {
      border: 0.75pt solid #94a3b8;
      padding: 4px 6.5px;
      vertical-align: top;
      text-align: left;
    }
    th {
      background: #e8eef5;
      color: #1e3a5f;
      font-weight: 700;
    }
    tbody tr:nth-child(even) td {
      background: #f8fafc;
    }

    .sec-identitas table td:first-child {
      width: 28%;
      font-weight: 600;
      background: #f1f5f9;
    }
    .sec-identitas table thead { display: none; }

    .sec-pengalaman table th:nth-child(1),
    .sec-pengalaman table td:nth-child(1) { width: 17%; }
    .sec-pengalaman table th:nth-child(2),
    .sec-pengalaman table td:nth-child(2) { width: 15%; }
    .sec-pengalaman table th:nth-child(3),
    .sec-pengalaman table td:nth-child(3) { width: 68%; }

    .sec-asesmen {
      font-size: 8.35pt;
      line-height: 1.28;
    }
    .sec-asesmen h3 {
      margin: 4px 0 1.5px;
      font-size: 8.6pt;
    }
    .sec-asesmen ul,
    .sec-asesmen ol {
      margin: 1px 0 3px;
    }
    .sec-asesmen li {
      margin-bottom: 1px;
    }
    .sec-asesmen table {
      break-inside: avoid;
      page-break-inside: avoid;
      font-size: 7.85pt;
      margin: 2px 0 4px;
    }
    .sec-asesmen th,
    .sec-asesmen td {
      padding: 2.3px 5px;
    }
    .sec-asesmen .callout-box {
      padding: 4.5px 8px;
      margin: 3px 0 4px;
    }

    .sec-pengesahan {
      margin-top: 2px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sec-pengesahan h2.sec-heading { display: none; }
    .sec-pengesahan table { border: none; margin-top: 3px; }
    .sec-pengesahan th, .sec-pengesahan td {
      border: none;
      background: transparent !important;
      width: 50%;
      padding: 1px 6px;
      font-weight: 400;
      color: #111827;
      font-size: 8.5pt;
      line-height: 1.3;
    }

    .callout-box {
      border: 0.9pt solid #1e3a5f;
      border-left: 3.5pt solid #1e3a5f;
      background: #f8fafc;
      padding: 6.5px 9px;
      border-radius: 3px;
      margin: 5px 0 7px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .math-block {
      margin: 4px 0 6px;
      text-align: center;
      overflow: hidden;
    }
    .katex { font-size: 0.98em; }
    .katex-display { margin: 0.25em 0 !important; }

    /* Lampiran 1: LKPD Khusus 1 Halaman A4 Siap Fotokopi */
    .lkpd-page {
      page: lkpd;
      break-before: page;
      page-break-before: always;
      font-size: 8.45pt;
      line-height: 1.32;
    }
    .lkpd-header {
      display: flex;
      align-items: center;
      gap: 10px;
      border: 1.4pt solid #1e3a5f;
      border-radius: 4px;
      padding: 5px 8px;
      margin-bottom: 5px;
      background: #f8fafc;
    }
    .lkpd-logo { width: 34px; height: 34px; object-fit: contain; }
    .lkpd-school {
      margin: 0;
      font-size: 7.3pt;
      font-weight: 700;
      color: #334e68;
      letter-spacing: 0.04em;
    }
    .lkpd-title {
      margin: 1px 0;
      font-size: 10.5pt;
      font-weight: 800;
      color: #1e3a5f;
    }
    .lkpd-sub { margin: 0; font-size: 7.9pt; color: #334155; }
    .voucher-figure {
      margin: 4px 0 6px;
      padding: 5px 8px 3px;
      border: 0.9pt solid #cbd5e1;
      border-radius: 4px;
      background: #ffffff;
      break-inside: avoid;
    }
    .voucher-figure svg {
      display: block;
      width: 100%;
      height: auto;
      max-height: 45mm;
    }
    .lkpd-page h4 {
      margin: 4.5px 0 2px;
      font-size: 8.6pt;
    }
    .lkpd-page p { margin: 0 0 3px; }
    .lkpd-page ul, .lkpd-page ol { margin: 1.5px 0 3.5px; }
    .lkpd-page li { margin-bottom: 1.5px; }
    .lkpd-page table { margin: 3px 0 4.5px; font-size: 8.1pt; }
    .lkpd-page table td { padding: 3.5px 5.5px; }
    .lkpd-page table tr:not(:first-child) td { height: 18px; }
    .lkpd-page .math-block { margin: 2px 0 3.5px; }
    .lkpd-page .write-box { margin: 2.5px 0 4.5px; }

    .blank-line {
      display: inline-block;
      border-bottom: 0.9pt solid #334155;
      height: 1.05em;
      vertical-align: baseline;
      margin: 0 2px;
    }
    .slot-box {
      display: inline-block;
      min-width: 13mm;
      height: 5mm;
      border: 0.8pt solid #475569;
      border-radius: 2px;
      vertical-align: middle;
      margin: 0 1px;
      background: #ffffff;
    }
    .choice-pill {
      display: inline-block;
      border: 0.8pt solid #1e3a5f;
      border-radius: 999px;
      padding: 1px 7px;
      font-size: 8.3pt;
      font-weight: 600;
      color: #1e3a5f;
      margin: 0 2px;
    }
    .write-box {
      width: 100%;
      border: 0.8pt dashed #64748b;
      border-radius: 3px;
      background: #ffffff;
      margin: 3.5px 0 6px;
    }

    /* Lampiran 2: Kunci & Pembahasan (Padat 1 Halaman A4) */
    .kunci-page {
      break-before: page;
      page-break-before: always;
      font-size: 8.5pt;
      line-height: 1.36;
    }
    .kunci-page h3 {
      margin: 6px 0 2px;
      font-size: 9.2pt;
    }
    .kunci-page h4 {
      margin: 5px 0 2.5px;
      font-size: 8.6pt;
    }
    .kunci-page .math-block {
      margin: 2px 0 3.5px;
    }
    .kunci-page .katex {
      font-size: 0.92em;
    }
    .cols-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin: 4px 0 6px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .col-card {
      min-width: 0;
      overflow: hidden;
      border: 0.75pt solid #cbd5e1;
      border-radius: 4px;
      background: #f8fafc;
      padding: 6px 8px;
    }
    .col-card p:last-child {
      margin-bottom: 0;
    }
  </style>
  <script src="${katexJsUrl}"></script>
</head>
<body>
  <header class="kop">
    ${logoDataUri ? `<img class="kop-logo" src="${logoDataUri}" alt="Logo SMA PU Al Bayan Putri" />` : ""}
    <div class="kop-text">
      <p class="kop-yayasan">SMA Pesantren Unggul Al Bayan Putri Goalpara · Kurikulum Merdeka</p>
      <h1 class="kop-judul">RENCANA PEMBELAJARAN MENDALAM (RPM)</h1>
      <p class="kop-sub">Topik: Undian Kantin Sekolah — Peluang Kejadian Majemuk Bertingkat (Ruang Sampel Tetap vs Dinamis)</p>
    </div>
  </header>

  <main>
    ${mainHtml}
    ${lkpdHtml}
    ${kunciHtml}
  </main>

  <script>
    window.__katexErrors = 0;
    for (const el of document.querySelectorAll(".math-inline, .math-block")) {
      const tex = el.getAttribute("data-tex") || "";
      const displayMode = el.classList.contains("math-block");
      try {
        window.katex.render(tex, el, { displayMode, throwOnError: true, strict: "warn" });
      } catch (err) {
        window.__katexErrors += 1;
        el.textContent = "[KaTeX Error: " + err.message + "]";
      }
    }
    window.__mathReady = true;
  </script>
</body>
</html>`;
}

async function printPdfWithChrome(htmlPath, pdfPath) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "rpm-chrome-"));

  const port = 19400 + Math.floor(Math.random() * 500);
  const chrome = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  let ws;
  try {
    let targets = [];
    for (let i = 0; i < 40; i += 1) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/list`);
        targets = await res.json();
        if (targets.length > 0) break;
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    if (!pageTarget) throw new Error("CDP target Chrome tidak ditemukan");

    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener("open", r, { once: true }));

    let cid = 0;
    const pending = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    });
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++cid;
        pending.set(id, (msg) => (msg.error ? reject(msg.error) : resolve(msg.result)));
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 794,
      height: 1123,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Page.navigate", { url: pathToFileURL(htmlPath).href });
    await new Promise((r) => setTimeout(r, 800));
    await send("Emulation.setEmulatedMedia", { media: "print" });

    const diag = await send("Runtime.evaluate", {
      awaitPromise: true,
      expression: `(async () => {
        for (let i = 0; i < 40; i++) {
          if (window.__mathReady) break;
          await new Promise(r => setTimeout(r, 100));
        }
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        let shrunk = 0;
        let overflows = 0;
        for (const box of document.querySelectorAll(".math-block")) {
          const inner = box.querySelector(".katex-html") || box.firstElementChild;
          if (!inner) continue;
          const avail = box.clientWidth;
          const actual = inner.getBoundingClientRect().width;
          if (avail > 0 && actual > avail) {
            const scale = Math.max(0.75, (avail - 4) / actual);
            box.style.fontSize = (scale * 100).toFixed(1) + "%";
            shrunk += 1;
            if (inner.getBoundingClientRect().width > avail + 1) overflows += 1;
          }
        }
        return JSON.stringify({
          katexNodes: document.querySelectorAll(".katex").length,
          katexErrors: window.__katexErrors || 0,
          shrunk,
          overflows
        });
      })()`,
    });

    const pdf = await send("Page.printToPDF", {
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
    });
    fs.writeFileSync(pdfPath, Buffer.from(pdf.data, "base64"));
    return JSON.parse(diag.result.value);
  } finally {
    ws?.close();
    chrome.kill();
    await new Promise((r) => setTimeout(r, 300));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {}
  }
}

async function main() {
  const md = fs.readFileSync(MD_PATH, "utf8");
  const html = buildHtmlDocument(md);
  const tmpHtml = path.join(__dirname, ".rpm-build.tmp.html");
  fs.writeFileSync(tmpHtml, html, "utf8");
  try {
    const info = await printPdfWithChrome(tmpHtml, PDF_PATH);
    const bytes = fs.statSync(PDF_PATH).size;
    const pagesOut = execFileSync("pdfinfo", [PDF_PATH], { encoding: "utf8" }).match(/Pages:\s+(\d+)/);
    const pages = pagesOut ? Number(pagesOut[1]) : "?";
    console.log(
      JSON.stringify({ pdf: PDF_PATH, bytes, pages, ...info }, null, 2),
    );
  } finally {
    fs.rmSync(tmpHtml, { force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
