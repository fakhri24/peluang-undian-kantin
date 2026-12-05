import { CARD_INFO, buildCardTokens, computeBoxMetrics } from "../core/lottery-box.js";
import { cloneTemplateElement, qs, qsTemplate } from "./dom.js";

/**
 * Memformat baris sub-keterangan rasio (bentuk sederhana dan persentase).
 * @param {import("../core/fraction.js").RatioSummary} ratio
 * @returns {string}
 */
function formatSubRatio(ratio) {
  if (ratio.canSimplify) {
    return `= ${ratio.reducedText} (${ratio.percentText})`;
  }
  return ratio.percentText;
}

/**
 * Menentukan dua baris teks pada tiket voucher sesuai jenis kartu dan statusnya.
 * @param {import("../core/lottery-box.js").CardToken} token
 * @returns {{ line1: string, line2: string }}
 */
function getVoucherLines(token) {
  const info = CARD_INFO[token.type];
  if (token.status === "taken") {
    return { line1: info.shortLabel, line2: "Terambil" };
  }
  if (token.type === "drink") return { line1: "Minuman", line2: "Gratis" };
  if (token.type === "food") return { line1: "Makanan", line2: "Gratis" };
  return { line1: "", line2: "" };
}

/**
 * Merender 15 kupon voucher ke dalam 3 kelompok (6 Minuman, 4 Makanan, 5 Kosong).
 * @param {HTMLElement} panel
 * @param {import("../core/lottery-box.js").BoxCounts} box
 */
function renderBoxTokens(panel, box) {
  const templateEl = qsTemplate(document, '[data-ref="tpl-card-token"]');
  const tokens = buildCardTokens(box);
  /** @type {Record<import("../core/lottery-box.js").CardType, HTMLElement[]>} */
  const groups = { drink: [], food: [], empty: [] };

  for (const token of tokens) {
    const el = cloneTemplateElement(templateEl);
    const info = CARD_INFO[token.type];
    const order = groups[token.type].length + 1;
    const statusText = token.status === "in-box" ? "di dalam kotak" : "sudah terambil";
    const lines = getVoucherLines(token);

    el.dataset.cardType = token.type;
    el.dataset.state = token.status;
    el.setAttribute("aria-label", `${info.label} #${order} (${statusText})`);
    qs(el, '[data-ref="token-line-1"]').textContent = lines.line1;
    qs(el, '[data-ref="token-line-2"]').textContent = lines.line2;
    groups[token.type].push(el);
  }

  qs(panel, '[data-ref="pile-drink"]').replaceChildren(...groups.drink);
  qs(panel, '[data-ref="pile-food"]').replaceChildren(...groups.food);
  qs(panel, '[data-ref="pile-empty"]').replaceChildren(...groups.empty);
}

/**
 * Merender kartu status pengambilan terakhir pada Tahap 1.
 * @param {HTMLElement} panel
 * @param {import("../core/lottery-box.js").DrawRecord | null} lastRecord
 */
function renderLastDraw(panel, lastRecord) {
  const card = qs(panel, '[data-ref="last-draw-card"]');
  const titleEl = qs(panel, '[data-ref="last-draw-title"]');
  const detailEl = qs(panel, '[data-ref="last-draw-detail"]');

  if (!lastRecord) {
    card.dataset.state = "idle";
    titleEl.textContent = "Belum ada kartu yang diambil.";
    detailEl.textContent =
      "Klik Ambil 1 Kartu Acak atau pilih kartu tertentu di atas untuk mengamati perubahan ruang sampel.";
    return;
  }

  const info = CARD_INFO[lastRecord.drawn];
  card.dataset.state = lastRecord.returned ? "returned" : "removed";

  if (lastRecord.returned) {
    titleEl.textContent = `Pengambilan #${lastRecord.step}: ${info.label} (Dikembalikan ke kotak)`;
    detailEl.textContent = `Ruang sampel tetap n(S) = ${lastRecord.afterTotal}. Peluang hadiah berikutnya: ${lastRecord.nextProbPrize.rawText} (${lastRecord.nextProbPrize.percentText}).`;
    return;
  }

  titleEl.textContent = `Pengambilan #${lastRecord.step}: ${info.label} (Tidak dikembalikan)`;
  detailEl.textContent = `Ruang sampel berkurang dari ${lastRecord.beforeTotal} menjadi n(S) = ${lastRecord.afterTotal}. Peluang hadiah berikutnya: ${lastRecord.nextProbPrize.rawText} (${lastRecord.nextProbPrize.percentText}).`;
}

/**
 * Merender tabel riwayat pengamatan (urutan terbaru di atas agar langsung terlihat).
 * @param {HTMLElement} panel
 * @param {readonly import("../core/lottery-box.js").DrawRecord[]} history
 */
function renderHistoryTable(panel, history) {
  const tbody = qs(panel, '[data-ref="history-tbody"]');
  const emptyNote = qs(panel, '[data-ref="history-empty-note"]');
  const countBadge = qs(panel, '[data-ref="history-count-badge"]');
  const templateEl = qsTemplate(document, '[data-ref="tpl-history-row"]');

  countBadge.textContent = `${history.length} pengambilan`;
  emptyNote.dataset.state = history.length === 0 ? "visible" : "hidden";

  const rows = [...history].reverse().map((record) => {
    const row = cloneTemplateElement(templateEl);
    const info = CARD_INFO[record.drawn];
    const pill = qs(row, '[data-ref="col-card"]');
    pill.dataset.cardType = record.drawn;
    qs(row, '[data-ref="col-card-text"]').textContent = info.label;

    qs(row, '[data-ref="col-step"]').textContent = `#${record.step}`;
    qs(row, '[data-ref="col-status"]').textContent = record.returned
      ? "Dikembalikan ke kotak"
      : "Keluar dari kotak";
    qs(row, '[data-ref="col-total"]').textContent = `${record.beforeTotal} → ${record.afterTotal}`;
    qs(row, '[data-ref="col-prob"]').textContent =
      `${record.nextProbPrize.rawText} (${record.nextProbPrize.percentText})`;
    return row;
  });

  tbody.replaceChildren(...rows);
}

/**
 * Merender keseluruhan panel Tahap 1: Eksperimen Kotak.
 * @param {HTMLElement} appRoot
 * @param {import("../core/lab-state.js").ExperimentState} experiment
 */
export function renderExperimentView(appRoot, experiment) {
  const panel = qs(appRoot, '[data-ref="panel-experiment"]');
  const metrics = computeBoxMetrics(experiment.box);

  for (const btn of panel.querySelectorAll('[data-action="set-rule"]')) {
    if (!(btn instanceof HTMLElement)) continue;
    const active = btn.dataset.rule === experiment.rule;
    btn.dataset.state = active ? "active" : "inactive";
    btn.setAttribute("aria-pressed", String(active));
  }

  qs(panel, '[data-ref="rule-description"]').textContent =
    experiment.rule === "return-all"
      ? "Aturan A aktif: setiap kartu yang diambil—baik hadiah maupun kosong—selalu dikembalikan lagi ke dalam kotak."
      : "Aturan B aktif: hanya Kertas Kosong yang dikembalikan ke kotak; kartu Minuman dan Makanan yang terambil tidak dikembalikan.";

  qs(panel, '[data-ref="box-total-badge"]').textContent = `${metrics.total} kartu di kotak`;
  qs(panel, '[data-ref="count-drink"]').textContent = String(metrics.drink);
  qs(panel, '[data-ref="count-food"]').textContent = String(metrics.food);
  qs(panel, '[data-ref="count-empty"]').textContent = String(metrics.empty);

  const pickDrink = qs(panel, '[data-ref="btn-pick-drink"]');
  const pickFood = qs(panel, '[data-ref="btn-pick-food"]');
  if (pickDrink instanceof HTMLButtonElement) pickDrink.disabled = metrics.drink === 0;
  if (pickFood instanceof HTMLButtonElement) pickFood.disabled = metrics.food === 0;

  qs(panel, '[data-ref="metric-total"]').textContent = String(metrics.total);
  qs(panel, '[data-ref="metric-total-sub"]').textContent =
    `Sisa hadiah: ${metrics.prizes} · Kosong: ${metrics.empty}`;
  qs(panel, '[data-ref="metric-drink"]').textContent = metrics.probDrink.rawText;
  qs(panel, '[data-ref="metric-drink-sub"]').textContent = formatSubRatio(metrics.probDrink);
  qs(panel, '[data-ref="metric-food"]').textContent = metrics.probFood.rawText;
  qs(panel, '[data-ref="metric-food-sub"]').textContent = formatSubRatio(metrics.probFood);
  qs(panel, '[data-ref="metric-prize"]').textContent = metrics.probPrize.rawText;
  qs(panel, '[data-ref="metric-prize-sub"]').textContent = formatSubRatio(metrics.probPrize);

  renderBoxTokens(panel, experiment.box);
  renderLastDraw(panel, experiment.lastRecord);
  renderHistoryTable(panel, experiment.history);
}
