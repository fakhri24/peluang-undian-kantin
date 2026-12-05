import {
  TAB_ORDER,
  createEmptySimulation,
  createInitialExperiment,
  isValidCardType,
  isValidGuess,
  isValidRule,
  isValidTab,
} from "../core/lab-state.js";
import { CARD_INFO, applyDraw, pickRandomCard } from "../core/lottery-box.js";
import {
  MAX_QUEUE_POSITIONS,
  mergeQueueSimulations,
  runQueueSimulation,
} from "../core/queue-reflection.js";
import { createAniActions } from "./ani-actions.js";
import { dismissToast, showToast } from "./toast.js";

/**
 * Menjalankan satu pengambilan kartu pada state eksperimen dan mengembalikan state baru.
 * @param {import("../core/lab-state.js").LabAppState} prev
 * @param {import("../core/lottery-box.js").CardType} cardType
 * @returns {import("../core/lab-state.js").LabAppState}
 */
function performExperimentDraw(prev, cardType) {
  const nextStep = prev.experiment.history.length + 1;
  const result = applyDraw(prev.experiment.box, cardType, prev.experiment.rule, nextStep);
  if (!result) return prev;
  return {
    ...prev,
    experiment: {
      ...prev.experiment,
      box: result.nextBox,
      history: [...prev.experiment.history, result.record],
      lastRecord: result.record,
    },
  };
}

/**
 * Membuat tabel seluruh handler aksi aplikasi untuk delegasi event terpusat.
 * @param {ReturnType<typeof import("../core/store.js").createStore<import("../core/lab-state.js").LabAppState>>} store
 * @returns {Record<string, (trigger: HTMLElement) => void>}
 */
export function createLabActions(store) {
  return {
    ...createAniActions(store),

    "toggle-theme"() {
      store.setState((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }));
    },

    "toggle-fullscreen"() {
      const rootEl = document.documentElement;
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {
          showToast("Gagal keluar layar penuh", "Tekan tombol Esc untuk keluar.", "info");
        });
        return;
      }
      if (!document.fullscreenEnabled || typeof rootEl.requestFullscreen !== "function") {
        showToast(
          "Layar penuh tidak didukung",
          "Peramban perangkat ini belum mendukung mode layar penuh otomatis.",
          "info",
        );
        return;
      }
      rootEl.requestFullscreen().catch(() => {
        showToast(
          "Layar penuh dibatasi",
          "Izinkan layar penuh atau tekan F11 pada papan ketik.",
          "info",
        );
      });
    },

    "set-tab"(trigger) {
      const nextTab = trigger.dataset.tab;
      if (!isValidTab(nextTab)) return;
      store.setState((prev) => ({ ...prev, activeTab: nextTab }));
    },

    "step-tab"(trigger) {
      const dir = trigger.dataset.dir === "prev" ? -1 : 1;
      const idx = TAB_ORDER.indexOf(store.getState().activeTab);
      const nextIdx = Math.min(Math.max(idx + dir, 0), TAB_ORDER.length - 1);
      store.setState((prev) => ({ ...prev, activeTab: TAB_ORDER[nextIdx] }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    "set-rule"(trigger) {
      const nextRule = trigger.dataset.rule;
      if (!isValidRule(nextRule) || nextRule === store.getState().experiment.rule) return;
      store.setState((prev) => ({ ...prev, experiment: createInitialExperiment(nextRule) }));
      const label =
        nextRule === "return-all"
          ? "Aturan A (Semua Dikembalikan)"
          : "Aturan B (Hanya Kosong Dikembalikan)";
      showToast("Aturan diubah", `Kotak direset ke 15 kartu untuk ${label}.`, "info");
    },

    "draw-random"() {
      const picked = pickRandomCard(store.getState().experiment.box);
      store.setState((prev) => performExperimentDraw(prev, picked));
    },

    "draw-specific"(trigger) {
      const cardType = trigger.dataset.card;
      if (!isValidCardType(cardType)) return;
      if (store.getState().experiment.box[cardType] <= 0) {
        showToast("Kartu habis", `Semua ${CARD_INFO[cardType].label} sudah keluar.`, "warning");
        return;
      }
      store.setState((prev) => performExperimentDraw(prev, cardType));
    },

    "reset-experiment"() {
      store.setState((prev) => ({
        ...prev,
        experiment: createInitialExperiment(prev.experiment.rule),
      }));
      showToast("Kotak direset", "Seluruh 15 kartu kembali ke komposisi awal.", "info");
    },

    "pick-guess"(trigger) {
      const guess = trigger.dataset.guess;
      if (!isValidGuess(guess)) return;
      store.setState((prev) => ({
        ...prev,
        reflection: { ...prev.reflection, guess, proofRevealed: true },
      }));
    },

    "reveal-proof"() {
      store.setState((prev) => ({
        ...prev,
        reflection: { ...prev.reflection, proofRevealed: true },
      }));
    },

    "run-sim"(trigger) {
      const rounds = Number(trigger.dataset.rounds);
      if (!Number.isFinite(rounds) || rounds <= 0) return;
      const batch = runQueueSimulation(rounds, MAX_QUEUE_POSITIONS);
      store.setState((prev) => ({
        ...prev,
        reflection: {
          ...prev.reflection,
          proofRevealed: true,
          simulation: mergeQueueSimulations(prev.reflection.simulation, batch),
        },
      }));
    },

    "reset-sim"() {
      store.setState((prev) => ({
        ...prev,
        reflection: { ...prev.reflection, simulation: createEmptySimulation() },
      }));
    },

    "dismiss-toast"(trigger) {
      dismissToast(trigger);
    },
  };
}
