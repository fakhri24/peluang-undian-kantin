const SVG_NS = "http://www.w3.org/2000/svg";
const CHART_LEFT = 54;
const CHART_RIGHT = 736;
const CHART_TOP = 30;
const CHART_BOTTOM = 240;
const CHART_MAX = 0.8;

/**
 * Membuat elemen SVG secara aman dengan atribut datar tanpa innerHTML.
 * @param {string} tag
 * @param {Record<string, string | number>} attrs
 * @param {string} [text]
 * @returns {SVGElement}
 */
function svgEl(tag, attrs, text) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, String(value));
  }
  if (typeof text === "string") el.textContent = text;
  return el;
}

/**
 * Membuat elemen teks SVG ringkas untuk label sumbu dan nilai batang.
 * @param {number} x
 * @param {number} y
 * @param {string} text
 * @param {Record<string, string | number>} styleAttrs
 * @returns {SVGElement}
 */
function svgText(x, y, text, styleAttrs) {
  return svgEl("text", { x: x.toFixed(1), y: y.toFixed(1), ...styleAttrs }, text);
}

/**
 * Memetakan rasio peluang [0, 0.8] ke koordinat vertikal SVG.
 * @param {number} ratio
 * @returns {number}
 */
function ratioToY(ratio) {
  const clamped = Math.min(Math.max(ratio, 0), CHART_MAX);
  return CHART_BOTTOM - (clamped / CHART_MAX) * (CHART_BOTTOM - CHART_TOP);
}

/**
 * Menambahkan garis kisi horizontal, label persen sumbu Y, dan garis acuan Aturan A.
 * @param {SVGElement} svg
 */
function appendAxesAndReference(svg) {
  for (const tick of [0, 0.2, 0.4, 0.6, 0.8]) {
    const y = ratioToY(tick);
    const yStr = y.toFixed(1);
    svg.appendChild(
      svgEl("line", {
        x1: CHART_LEFT,
        y1: yStr,
        x2: CHART_RIGHT,
        y2: yStr,
        stroke: "var(--chart-grid)",
        "stroke-width": tick === 0 ? 1.5 : 1,
      }),
    );
    svg.appendChild(
      svgText(CHART_LEFT - 10, y + 4, `${Math.round(tick * 100)}%`, {
        "text-anchor": "end",
        fill: "var(--color-text-muted)",
        "font-size": 12,
        "font-family": "var(--font-mono)",
      }),
    );
  }

  const refY = ratioToY(10 / 15);
  const refYStr = refY.toFixed(1);
  svg.appendChild(
    svgEl("line", {
      x1: CHART_LEFT,
      y1: refYStr,
      x2: CHART_RIGHT,
      y2: refYStr,
      stroke: "var(--chart-ref-line)",
      "stroke-width": 2,
      "stroke-dasharray": "6 5",
    }),
  );
  svg.appendChild(
    svgText(CHART_RIGHT, refY - 8, "Aturan A (semua kembali): konstan 66,7%", {
      "text-anchor": "end",
      fill: "var(--chart-ref-line)",
      "font-size": 12,
      "font-weight": 700,
    }),
  );
}

/**
 * Menambahkan satu kolom batang teoretis beserta label sumbu X dan titik simulasi.
 * @param {SVGElement} svg
 * @param {import("../core/queue-reflection.js").QueuePoint} point
 * @param {number} centerX
 * @param {number | null} simRatio
 */
function appendBarColumn(svg, point, centerX, simRatio) {
  const barWidth = 44;
  const barY = ratioToY(point.returnEmptyProb);
  const highlight = point.position === 1 || point.position === 5 || point.position === 10;

  svg.appendChild(
    svgEl("rect", {
      x: (centerX - barWidth / 2).toFixed(1),
      y: barY.toFixed(1),
      width: barWidth,
      height: Math.max(0, CHART_BOTTOM - barY).toFixed(1),
      rx: 6,
      fill: highlight ? "var(--chart-bar-fill)" : "var(--chart-bar-muted)",
    }),
  );
  svg.appendChild(
    svgText(centerX, CHART_BOTTOM - 12, point.returnEmptyPct, {
      "text-anchor": "middle",
      fill: "var(--color-primary-fg)",
      "font-size": 11,
      "font-weight": 700,
      "font-family": "var(--font-mono)",
    }),
  );
  svg.appendChild(
    svgText(centerX, CHART_BOTTOM + 20, `Ke-${point.position}`, {
      "text-anchor": "middle",
      fill: "var(--color-text)",
      "font-size": 12,
      "font-weight": highlight ? 700 : 500,
    }),
  );

  if (simRatio !== null) {
    svg.appendChild(
      svgEl("circle", {
        cx: centerX.toFixed(1),
        cy: ratioToY(simRatio).toFixed(1),
        r: 6,
        fill: "var(--chart-dot-fill)",
        stroke: "var(--chart-dot-stroke)",
        "stroke-width": 2,
      }),
    );
  }
}

/**
 * Merender grafik batang vektor SVG peluang Orang ke-1 s.d. ke-10 plus titik simulasi.
 * @param {HTMLElement} container
 * @param {readonly import("../core/queue-reflection.js").QueuePoint[]} points
 * @param {import("../core/queue-reflection.js").QueueSimulation} simulation
 */
export function renderQueueChart(container, points, simulation) {
  const svg = svgEl("svg", {
    viewBox: "0 0 760 290",
    role: "img",
    "aria-label":
      "Grafik batang peluang menang Orang ke-1 sampai Orang ke-10 yang menurun dari 66,7 persen menjadi 47,5 persen.",
    "data-ui": "queue-svg",
  });
  svg.appendChild(svgEl("title", {}, "Perbandingan peluang menang Orang ke-1 hingga Orang ke-10"));
  appendAxesAndReference(svg);

  const slotWidth = (CHART_RIGHT - CHART_LEFT) / points.length;
  for (let i = 0; i < points.length; i += 1) {
    const centerX = CHART_LEFT + slotWidth * i + slotWidth / 2;
    const simRatio =
      simulation.rounds > 0 ? (simulation.winsByPosition[i] ?? 0) / simulation.rounds : null;
    appendBarColumn(svg, points[i], centerX, simRatio);
  }
  container.replaceChildren(svg);
}
