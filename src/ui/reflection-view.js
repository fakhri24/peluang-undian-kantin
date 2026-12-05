import { formatPercentId } from "../core/fraction.js";
import { computeExactQueueProbabilities, evaluateQueueGuess } from "../core/queue-reflection.js";
import { cloneTemplateElement, qs, qsTemplate } from "./dom.js";
import { renderQueueChart } from "./queue-chart.js";

/** Daftar titik posisi kunci yang ditampilkan pada kartu ringkasan refleksi. */
const KEY_POSITIONS = [1, 2, 5, 10];

/** Cache peluang eksak 10 posisi antrean agar tidak dihitung berulang setiap render. */
const EXACT_QUEUE_POINTS = computeExactQueueProbabilities(10);

/**
 * Merender kartu ringkasan perbandingan posisi antrean kunci (Orang ke-1, 2, 5, 10).
 * @param {HTMLElement} panel
 * @param {import("../core/queue-reflection.js").QueueSimulation} simulation
 */
function renderQueueHighlights(panel, simulation) {
  const container = qs(panel, '[data-ref="queue-highlights"]');
  const templateEl = qsTemplate(document, '[data-ref="tpl-queue-highlight"]');

  const cards = KEY_POSITIONS.map((pos) => {
    const point = EXACT_QUEUE_POINTS[pos - 1];
    const card = cloneTemplateElement(templateEl);
    qs(card, '[data-ref="qh-label"]').textContent = `Orang ke-${pos}`;
    qs(card, '[data-ref="qh-theory"]').textContent = point.returnEmptyPct;

    if (simulation.rounds > 0) {
      const empRatio = (simulation.winsByPosition[pos - 1] ?? 0) / simulation.rounds;
      qs(card, '[data-ref="qh-sim"]').textContent =
        `Hasil simulasi: ${formatPercentId(empRatio, 1)}`;
    } else {
      const diff = (point.returnAllProb - point.returnEmptyProb) * 100;
      const diffLabel =
        diff < 0.05
          ? "Sama dengan awal (10/15)"
          : `Turun ${diff.toFixed(1).replace(".", ",")} poin persen`;
      qs(card, '[data-ref="qh-sim"]').textContent = diffLabel;
    }

    return card;
  });

  container.replaceChildren(...cards);
}

/**
 * Merender keseluruhan panel Tahap 3: Refleksi Antrean.
 * @param {HTMLElement} appRoot
 * @param {import("../core/lab-state.js").ReflectionState} reflection
 */
export function renderReflectionView(appRoot, reflection) {
  const panel = qs(appRoot, '[data-ref="panel-reflection"]');

  for (const btn of panel.querySelectorAll('[data-action="pick-guess"]')) {
    if (!(btn instanceof HTMLElement)) continue;
    const isChosen = btn.dataset.guess === reflection.guess;
    btn.dataset.state = isChosen ? "active" : "inactive";
    btn.setAttribute("aria-pressed", String(isChosen));
  }

  const triggerRow = qs(panel, '[data-ref="proof-trigger-row"]');
  triggerRow.hidden = reflection.proofRevealed;

  const feedbackBox = qs(panel, '[data-ref="guess-feedback"]');
  if (reflection.guess) {
    const fb = evaluateQueueGuess(reflection.guess);
    feedbackBox.hidden = false;
    feedbackBox.dataset.state = fb.tone;
    qs(panel, '[data-ref="guess-feedback-title"]').textContent = fb.headline;
    qs(panel, '[data-ref="guess-feedback-body"]').textContent = fb.explanation;
  } else {
    feedbackBox.hidden = true;
    feedbackBox.dataset.state = "closed";
  }

  const proofCard = qs(panel, '[data-ref="queue-proof-card"]');
  proofCard.hidden = !reflection.proofRevealed;

  if (!reflection.proofRevealed) return;

  const simStatus = qs(panel, '[data-ref="sim-status-label"]');
  simStatus.textContent =
    reflection.simulation.rounds > 0
      ? `Titik hasil simulasi (${reflection.simulation.rounds} ronde)`
      : "Titik simulasi (klik Uji 100 Ronde untuk menampilkan)";

  const resetBtn = qs(panel, '[data-ref="btn-reset-sim"]');
  if (resetBtn instanceof HTMLButtonElement) {
    resetBtn.disabled = reflection.simulation.rounds === 0;
  }

  renderQueueChart(
    qs(panel, '[data-ref="queue-chart-wrap"]'),
    EXACT_QUEUE_POINTS,
    reflection.simulation,
  );
  renderQueueHighlights(panel, reflection.simulation);
}
