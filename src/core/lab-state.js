import { INITIAL_BOX } from "./lottery-box.js";
import { MAX_QUEUE_POSITIONS } from "./queue-reflection.js";

/**
 * @typedef {"experiment" | "ani" | "reflection"} LabTab
 * @typedef {"light" | "dark"} ThemeMode
 * @typedef {{
 *   rule: import("./lottery-box.js").DrawRule,
 *   box: import("./lottery-box.js").BoxCounts,
 *   history: import("./lottery-box.js").DrawRecord[],
 *   lastRecord: import("./lottery-box.js").DrawRecord | null
 * }} ExperimentState
 * @typedef {{
 *   caseId: import("./ani-challenge.js").AniCaseId,
 *   slots: import("./lottery-box.js").CardType[],
 *   discoveredKeys: Record<import("./ani-challenge.js").AniCaseId, string[]>
 * }} AniState
 * @typedef {{
 *   guess: import("./queue-reflection.js").QueueGuess | null,
 *   proofRevealed: boolean,
 *   simulation: import("./queue-reflection.js").QueueSimulation
 * }} ReflectionState
 * @typedef {{
 *   activeTab: LabTab,
 *   theme: ThemeMode,
 *   projectorMode: boolean,
 *   experiment: ExperimentState,
 *   ani: AniState,
 *   reflection: ReflectionState,
 *   banner: { kind: "closed" | "info" | "success" | "warning" | "error", text: string }
 * }} LabAppState
 */

/** Urutan tab utama aplikasi untuk navigasi Lanjut/Kembali dan tombol panah. */
export const TAB_ORDER = Object.freeze(/** @type {const} */ (["experiment", "ani", "reflection"]));

/**
 * Membuat state awal eksperimen kotak undian untuk aturan tertentu.
 * @param {import("./lottery-box.js").DrawRule} [rule]
 * @returns {ExperimentState}
 */
export function createInitialExperiment(rule = "return-empty") {
  return {
    rule,
    box: { ...INITIAL_BOX },
    history: [],
    lastRecord: null,
  };
}

/**
 * Membuat state simulasi antrean kosong (0 ronde).
 * @returns {import("./queue-reflection.js").QueueSimulation}
 */
export function createEmptySimulation() {
  return {
    rounds: 0,
    winsByPosition: new Array(MAX_QUEUE_POSITIONS).fill(0),
  };
}

/**
 * Membuat state lengkap aplikasi saat halaman pertama kali dibuka.
 * @param {ThemeMode} [theme]
 * @param {boolean} [projectorMode]
 * @returns {LabAppState}
 */
export function createInitialState(theme = "light", projectorMode = false) {
  return {
    activeTab: "experiment",
    theme,
    projectorMode,
    experiment: createInitialExperiment("return-empty"),
    ani: {
      caseId: "two-thirds",
      slots: ["drink", "food", "empty", "empty"],
      discoveredKeys: {
        "two-thirds": [],
        "seven-twelfths": [],
      },
    },
    reflection: {
      guess: null,
      proofRevealed: false,
      simulation: createEmptySimulation(),
    },
    banner: { kind: "closed", text: "" },
  };
}

/**
 * Memeriksa apakah string termasuk ID tab yang sah.
 * @param {string | undefined} value
 * @returns {value is LabTab}
 */
export function isValidTab(value) {
  return value === "experiment" || value === "ani" || value === "reflection";
}

/**
 * Memeriksa apakah string termasuk aturan pengembalian yang sah.
 * @param {string | undefined} value
 * @returns {value is import("./lottery-box.js").DrawRule}
 */
export function isValidRule(value) {
  return value === "return-all" || value === "return-empty";
}

/**
 * Memeriksa apakah string termasuk jenis kartu yang sah.
 * @param {string | undefined} value
 * @returns {value is import("./lottery-box.js").CardType}
 */
export function isValidCardType(value) {
  return value === "drink" || value === "food" || value === "empty";
}

/**
 * Memeriksa apakah string termasuk ID kasus Anna yang sah.
 * @param {string | undefined} value
 * @returns {value is import("./ani-challenge.js").AniCaseId}
 */
export function isValidCaseId(value) {
  return value === "two-thirds" || value === "seven-twelfths";
}

/**
 * Memeriksa apakah string termasuk pilihan tebakan antrean yang sah.
 * @param {string | undefined} value
 * @returns {value is import("./queue-reflection.js").QueueGuess}
 */
export function isValidGuess(value) {
  return value === "first" || value === "fifth" || value === "same";
}
