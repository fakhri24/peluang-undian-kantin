import {
  ANI_CASES,
  buildPathDiagramData,
  evaluateAniSlots,
  listValidCombinations,
} from "../core/ani-challenge.js";
import { cloneTemplateElement, qs, qsTemplate } from "./dom.js";

/**
 * Merender 4 kartu slot interaktif untuk memilih kartu yang diambil 4 orang sebelum Anna.
 * @param {HTMLElement} panel
 * @param {readonly import("../core/lottery-box.js").CardType[]} slots
 */
function renderAniSlots(panel, slots) {
  const grid = qs(panel, '[data-ref="ani-slots-grid"]');
  const templateEl = qsTemplate(document, '[data-ref="tpl-ani-slot"]');

  const cards = slots.map((selectedCard, idx) => {
    const card = cloneTemplateElement(templateEl);
    card.dataset.slotIndex = String(idx);
    qs(card, '[data-ref="slot-heading"]').textContent = `Orang ke-${idx + 1}`;
    qs(card, '[data-ref="slot-group"]').setAttribute(
      "aria-label",
      `Pilih kartu Orang ke-${idx + 1}`,
    );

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
 * Merender pelacak kombinasi valid yang sudah ditemukan peserta.
 * @param {HTMLElement} panel
 * @param {import("../core/ani-challenge.js").AniCaseId} caseId
 * @param {readonly string[]} foundKeys
 */
function renderComboTracker(panel, caseId, foundKeys) {
  const listEl = qs(panel, '[data-ref="ani-combo-list"]');
  const counterEl = qs(panel, '[data-ref="ani-combo-counter"]');
  const templateEl = qsTemplate(document, '[data-ref="tpl-combo-pill"]');
  const validList = listValidCombinations(caseId);
  const foundSet = new Set(foundKeys);

  counterEl.textContent = `${foundSet.size} / ${validList.length} ditemukan`;

  const pills = validList.map((item, idx) => {
    const pill = cloneTemplateElement(templateEl);
    const isFound = foundSet.has(item.key);
    pill.dataset.state = isFound ? "found" : "locked";
    pill.dataset.drink = String(item.drink);
    pill.dataset.food = String(item.food);
    pill.dataset.empty = String(item.empty);
    qs(pill, '[data-ref="combo-mark"]').textContent = isFound ? "✓" : "○";
    qs(pill, '[data-ref="combo-text"]').textContent = isFound
      ? item.label
      : `Kombinasi valid #${idx + 1} (belum ditemukan)`;
    if (pill instanceof HTMLButtonElement) {
      pill.disabled = !isFound;
    }
    return pill;
  });

  listEl.replaceChildren(...pills);
}

/**
 * Merender diagram jalur x = 0..4 hadiah terambil di dalam panel Jembatan Aljabar.
 * @param {HTMLElement} panel
 * @param {import("../core/ani-challenge.js").AniCaseId} caseId
 */
function renderPathDiagram(panel, caseId) {
  const listEl = qs(panel, '[data-ref="ani-path-list"]');
  const templateEl = qsTemplate(document, '[data-ref="tpl-path-row"]');
  const rows = buildPathDiagramData(caseId);

  const nodes = rows.map((row) => {
    const el = cloneTemplateElement(templateEl);
    el.dataset.state = row.isTarget ? "target" : "normal";
    el.dataset.prizes = String(row.prizesTaken);
    qs(el, '[data-ref="path-x"]').textContent = `x = ${row.prizesTaken}`;
    qs(el, '[data-ref="path-desc"]').textContent =
      `${row.prizesTaken} hadiah + ${row.emptyTaken} kosong → sisa ${row.remainingPrizes} hadiah dari ${row.remainingTotal} kertas`;
    const ratioLabel = row.ratio.canSimplify
      ? `${row.ratio.rawText} = ${row.ratio.reducedText}`
      : row.ratio.rawText;
    qs(el, '[data-ref="path-ratio"]').textContent = ratioLabel;
    qs(el, '[data-ref="path-badge"]').textContent = row.isTarget
      ? `Cocok (${row.comboCount} kombinasi)`
      : `${row.ratio.percentText}`;
    return el;
  });

  listEl.replaceChildren(...nodes);
}

/**
 * Merender panel hasil evaluasi peluang Anna berdasarkan 4 slot yang sedang disusun.
 * @param {HTMLElement} panel
 * @param {import("../core/ani-challenge.js").AniCaseConfig} config
 * @param {import("../core/ani-challenge.js").AniEvaluation} evaluation
 */
function renderAniReadout(panel, config, evaluation) {
  const resultPanel = qs(panel, '[data-ref="ani-result-panel"]');
  const prob = evaluation.aniMetrics.probPrize;
  const rem = evaluation.remainingBox;

  resultPanel.dataset.state = evaluation.isMatch ? "match" : "miss";
  qs(panel, '[data-ref="ani-remaining-line"]').textContent =
    `${rem.drink} Minuman · ${rem.food} Makanan · ${rem.empty} Kosong (total ${evaluation.aniMetrics.total} kertas)`;
  qs(panel, '[data-ref="ani-prob-value"]').textContent = prob.canSimplify
    ? `${prob.rawText} = ${prob.reducedText}`
    : prob.rawText;
  qs(panel, '[data-ref="ani-prob-sub"]').textContent =
    `${prob.percentText} · Target: ${config.targetText}`;

  qs(panel, '[data-ref="ani-verdict"]').textContent = evaluation.isMatch
    ? `Cocok! Peluang Anna tepat ${config.targetText} dengan ${evaluation.prizesTaken} hadiah dan ${evaluation.emptyTaken} kertas kosong terambil sebelumnya.`
    : `Belum cocok (saat ini ${prob.reducedText}, target ${config.targetText}). Coba ubah kartu pada 4 orang sebelum Anna.`;
}

/**
 * Merender keseluruhan panel Tahap 2: Dilema Anna.
 * @param {HTMLElement} appRoot
 * @param {import("../core/lab-state.js").AniState} aniState
 */
export function renderAniView(appRoot, aniState) {
  const panel = qs(appRoot, '[data-ref="panel-ani"]');
  const config = ANI_CASES[aniState.caseId];
  const evaluation = evaluateAniSlots(aniState.slots, aniState.caseId);

  for (const btn of panel.querySelectorAll('[data-action="set-ani-case"]')) {
    if (!(btn instanceof HTMLElement)) continue;
    const active = btn.dataset.case === aniState.caseId;
    btn.dataset.state = active ? "active" : "inactive";
    btn.setAttribute("aria-pressed", String(active));
  }

  qs(panel, '[data-ref="ani-target-badge"]').textContent = `Target Anna: ${config.targetText}`;
  qs(panel, '[data-ref="ani-question-copy"]').textContent =
    aniState.caseId === "two-thirds"
      ? `${config.promptLead} ${config.targetText}?`
      : `${config.promptLead} ${config.targetText}. Temukan semua kombinasi 4 kartu yang mungkin!`;

  qs(panel, '[data-ref="proof-two-thirds"]').hidden = aniState.caseId !== "two-thirds";
  qs(panel, '[data-ref="proof-seven-twelfths"]').hidden = aniState.caseId !== "seven-twelfths";

  renderAniSlots(panel, aniState.slots);
  renderAniReadout(panel, config, evaluation);
  renderComboTracker(panel, aniState.caseId, aniState.discoveredKeys[aniState.caseId]);
  renderPathDiagram(panel, aniState.caseId);
}
