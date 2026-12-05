import { PEOPLE_BEFORE_ANI } from "../core/ani-challenge.js";
import { CARD_INFO, INITIAL_BOX, buildCardTokens } from "../core/lottery-box.js";
import { cloneTemplateElement, qs, qsTemplate } from "./dom.js";

/**
 * Memformat teks peluang ringkas untuk balon Anna.
 * @param {import("../core/fraction.js").RatioSummary} prob
 * @returns {string}
 */
function formatAnnaProb(prob) {
  if (prob.canSimplify) {
    return `${prob.rawText} = ${prob.reducedText}`;
  }
  return prob.rawText;
}

/**
 * Merender 4 kartu slot bergambar untuk memilih kartu yang diambil 4 orang sebelum Anna.
 * @param {HTMLElement} panel
 * @param {readonly import("../core/lottery-box.js").CardType[]} slots
 */
export function renderAniSlots(panel, slots) {
  const grid = qs(panel, '[data-ref="ani-slots-grid"]');
  const templateEl = qsTemplate(document, '[data-ref="tpl-ani-slot"]');

  const cards = slots.map((selectedCard, idx) => {
    const card = cloneTemplateElement(templateEl);
    const info = CARD_INFO[selectedCard];
    const order = idx + 1;
    const flowText = info.isPrize ? "Keluar kotak" : "↺ Kembali";

    card.dataset.slotIndex = String(idx);
    card.dataset.cardType = selectedCard;
    qs(card, '[data-ref="slot-order-num"]').textContent = String(order);
    qs(card, '[data-ref="slot-heading"]').textContent = `Orang ke-${order}`;

    const voucherBtn = qs(card, '[data-ref="slot-voucher-btn"]');
    voucherBtn.dataset.slotIndex = String(idx);
    voucherBtn.dataset.cardType = selectedCard;
    voucherBtn.setAttribute(
      "aria-label",
      `${info.shortLabel} ${flowText} — kartu Orang ke-${order}, klik untuk ganti`,
    );
    qs(card, '[data-ref="slot-card-name"]').textContent = info.shortLabel;
    qs(card, '[data-ref="slot-card-flow"]').textContent = flowText;
    qs(card, '[data-ref="slot-group"]').setAttribute("aria-label", `Pilih kartu Orang ke-${order}`);

    for (const btn of card.querySelectorAll('[data-action="set-ani-slot"]')) {
      if (!(btn instanceof HTMLElement)) continue;
      btn.dataset.slotIndex = String(idx);
      const isSelected = btn.dataset.card === selectedCard;
      btn.dataset.state = isSelected ? "active" : "inactive";
      btn.setAttribute("aria-pressed", String(isSelected));
    }
    return card;
  });

  grid.replaceChildren(...cards);
}

/**
 * Merender kartu visual Anna (Orang ke-5) di ujung antrean Tab 2.
 * @param {HTMLElement} panel
 * @param {import("../core/ani-challenge.js").AniCaseConfig} config
 * @param {import("../core/ani-challenge.js").AniEvaluation} evaluation
 */
export function renderAniAnnaCard(panel, config, evaluation) {
  const card = qs(panel, '[data-ref="ani-anna-card"]');
  const prob = evaluation.aniMetrics.probPrize;

  card.dataset.state = evaluation.isMatch ? "match" : "miss";
  qs(card, '[data-ref="ani-anna-prob"]').textContent = formatAnnaProb(prob);
  qs(card, '[data-ref="ani-anna-status"]').textContent = evaluation.isMatch
    ? `✓ Cocok ${config.targetText}`
    : `Target: ${config.targetText}`;
  qs(card, '[data-ref="ani-anna-taken"]').textContent =
    `${evaluation.prizesTaken} hadiah keluar · ${evaluation.emptyTaken} kosong kembali`;
}

/**
 * Merender 15 mini-voucher bergambar di dalam panel sisa kotak saat giliran Anna.
 * @param {HTMLElement} panel
 * @param {import("../core/lottery-box.js").BoxCounts} remainingBox
 * @param {number} emptyTaken
 */
export function renderAniMiniBox(panel, remainingBox, emptyTaken) {
  const templateEl = qsTemplate(document, '[data-ref="tpl-ani-mini-token"]');
  const tokens = buildCardTokens(remainingBox);
  /** @type {Record<import("../core/lottery-box.js").CardType, HTMLElement[]>} */
  const piles = { drink: [], food: [], empty: [] };

  for (const token of tokens) {
    const item = cloneTemplateElement(templateEl);
    const info = CARD_INFO[token.type];
    const statusText = token.status === "in-box" ? "masih di kotak" : "sudah terambil";

    item.dataset.cardType = token.type;
    item.dataset.state = token.status;
    item.setAttribute("title", `${info.shortLabel} (${statusText})`);
    piles[token.type].push(item);
  }

  qs(panel, '[data-ref="ani-mini-pile-drink"]').replaceChildren(...piles.drink);
  qs(panel, '[data-ref="ani-mini-pile-food"]').replaceChildren(...piles.food);
  qs(panel, '[data-ref="ani-mini-pile-empty"]').replaceChildren(...piles.empty);

  qs(panel, '[data-ref="ani-mini-count-drink"]').textContent =
    `${remainingBox.drink}/${INITIAL_BOX.drink} sisa`;
  qs(panel, '[data-ref="ani-mini-count-food"]').textContent =
    `${remainingBox.food}/${INITIAL_BOX.food} sisa`;
  qs(panel, '[data-ref="ani-mini-count-empty"]').textContent =
    `${remainingBox.empty}/${INITIAL_BOX.empty} utuh`;

  const returnNote =
    emptyTaken > 0
      ? `↺ ${emptyTaken}× terambil lalu kembali ke kotak`
      : "Selalu utuh 5 kertas di kotak";
  qs(panel, '[data-ref="ani-empty-return-note"]').textContent = returnNote;
}

/**
 * Menyusun daftar 4 jenis ikon untuk satu pil kombinasi valid.
 * @param {import("../core/ani-challenge.js").ComboItem} item
 * @param {boolean} isFound
 * @returns {("drink" | "food" | "empty" | "locked")[]}
 */
function buildComboIconKinds(item, isFound) {
  if (!isFound) {
    return new Array(PEOPLE_BEFORE_ANI).fill("locked");
  }
  /** @type {("drink" | "food" | "empty" | "locked")[]} */
  const kinds = [];
  for (let i = 0; i < item.drink; i += 1) kinds.push("drink");
  for (let i = 0; i < item.food; i += 1) kinds.push("food");
  for (let i = 0; i < item.empty; i += 1) kinds.push("empty");
  return kinds;
}

/**
 * Merender 4 ikon vektor kecil di dalam satu pil kombinasi valid pada pelacak Tab 2.
 * @param {HTMLElement} container
 * @param {import("../core/ani-challenge.js").ComboItem} item
 * @param {boolean} isFound
 */
export function renderComboIconRow(container, item, isFound) {
  const templateEl = qsTemplate(document, '[data-ref="tpl-combo-icon"]');
  const kinds = buildComboIconKinds(item, isFound);

  const chips = kinds.map((kind) => {
    const chip = cloneTemplateElement(templateEl);
    chip.dataset.cardType = kind;
    return chip;
  });

  container.replaceChildren(...chips);
}
