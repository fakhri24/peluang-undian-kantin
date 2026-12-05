import { fractionsEqual, summarizeRatio } from "./fraction.js";
import { INITIAL_BOX, computeBoxMetrics } from "./lottery-box.js";

/**
 * @typedef {"two-thirds" | "seven-twelfths"} AniCaseId
 * @typedef {{ id: AniCaseId, title: string, shortLabel: string, targetNum: number, targetDen: number, targetText: string, expectedPrizesTaken: number, promptLead: string }} AniCaseConfig
 * @typedef {{ key: string, drink: number, food: number, empty: number, label: string }} ComboItem
 * @typedef {{ drinkTaken: number, foodTaken: number, emptyTaken: number, prizesTaken: number, remainingBox: import("./lottery-box.js").BoxCounts, aniMetrics: import("./lottery-box.js").BoxMetrics, isMatch: boolean, comboKey: string }} AniEvaluation
 * @typedef {{ prizesTaken: number, emptyTaken: number, remainingPrizes: number, remainingTotal: number, ratio: import("./fraction.js").RatioSummary, isTarget: boolean, comboCount: number }} PathRow
 */

/** Jumlah orang yang mengambil kartu sebelum giliran Anna. */
export const PEOPLE_BEFORE_ANI = 4;

/** Konfigurasi dua kasus penalaran terbalik pada kotak kantin yang sama. */
export const ANI_CASES = Object.freeze({
  "two-thirds": Object.freeze({
    id: "two-thirds",
    title: "Kasus 1 · Target Peluang 2/3",
    shortLabel: "Kasus 1: Target 2/3",
    targetNum: 2,
    targetDen: 3,
    targetText: "2/3",
    expectedPrizesTaken: 0,
    promptLead:
      "Empat orang sudah mengambil kertas sebelum Anna (hanya kertas kosong yang dikembalikan). Kertas apa saja yang mungkin sudah terambil agar peluang Anna mendapat minuman atau makanan adalah",
  }),
  "seven-twelfths": Object.freeze({
    id: "seven-twelfths",
    title: "Kasus 2 · Target Peluang 7/12",
    shortLabel: "Kasus 2: Target 7/12",
    targetNum: 7,
    targetDen: 12,
    targetText: "7/12",
    expectedPrizesTaken: 3,
    promptLead:
      "Dengan kotak dan aturan yang sama, misalkan peluang Anna (orang kelima) mendapat minuman atau makanan menjadi",
  }),
});

/**
 * Membentuk kunci kombinasi kanonik (tidak bergantung urutan pengambilan 4 orang).
 * @param {number} drink
 * @param {number} food
 * @param {number} empty
 * @returns {string}
 */
export function makeComboKey(drink, food, empty) {
  return `${drink}-${food}-${empty}`;
}

/**
 * Memformat label ringkas satu kombinasi pengambilan 4 kartu.
 * @param {number} drink
 * @param {number} food
 * @param {number} empty
 * @returns {string}
 */
export function formatComboLabel(drink, food, empty) {
  return `${drink} Minuman · ${food} Makanan · ${empty} Kosong`;
}

/**
 * Mengevaluasi 4 slot pengambilan sebelum Anna terhadap target peluang kasus aktif.
 * @param {readonly import("./lottery-box.js").CardType[]} slots
 * @param {AniCaseId} caseId
 * @returns {AniEvaluation}
 */
export function evaluateAniSlots(slots, caseId) {
  const config = ANI_CASES[caseId];
  let drinkTaken = 0;
  let foodTaken = 0;
  let emptyTaken = 0;

  for (const card of slots) {
    if (card === "drink") drinkTaken += 1;
    else if (card === "food") foodTaken += 1;
    else emptyTaken += 1;
  }

  // Kertas kosong selalu dikembalikan sehingga jumlahnya di kotak tetap 5.
  const remainingBox = {
    drink: INITIAL_BOX.drink - drinkTaken,
    food: INITIAL_BOX.food - foodTaken,
    empty: INITIAL_BOX.empty,
  };
  const aniMetrics = computeBoxMetrics(remainingBox);
  const isMatch = fractionsEqual(
    { num: aniMetrics.prizes, den: aniMetrics.total },
    { num: config.targetNum, den: config.targetDen },
  );

  return {
    drinkTaken,
    foodTaken,
    emptyTaken,
    prizesTaken: drinkTaken + foodTaken,
    remainingBox,
    aniMetrics,
    isMatch,
    comboKey: makeComboKey(drinkTaken, foodTaken, emptyTaken),
  };
}

/**
 * Menghasilkan seluruh kombinasi unik (Minuman, Makanan, Kosong) yang memenuhi target.
 * @param {AniCaseId} caseId
 * @returns {ComboItem[]}
 */
export function listValidCombinations(caseId) {
  const x = ANI_CASES[caseId].expectedPrizesTaken;
  const empty = PEOPLE_BEFORE_ANI - x;
  /** @type {ComboItem[]} */
  const list = [];

  for (let drink = x; drink >= 0; drink -= 1) {
    const food = x - drink;
    if (drink <= INITIAL_BOX.drink && food <= INITIAL_BOX.food) {
      list.push({
        key: makeComboKey(drink, food, empty),
        drink,
        food,
        empty,
        label: formatComboLabel(drink, food, empty),
      });
    }
  }
  return list;
}

/**
 * Menyusun data diagram jalur berdasarkan banyaknya hadiah terambil x = 0 sampai 4.
 * @param {AniCaseId} caseId
 * @returns {PathRow[]}
 */
export function buildPathDiagramData(caseId) {
  const config = ANI_CASES[caseId];
  const initialPrizes = INITIAL_BOX.drink + INITIAL_BOX.food;
  const initialTotal = initialPrizes + INITIAL_BOX.empty;
  /** @type {PathRow[]} */
  const rows = [];

  for (let x = 0; x <= PEOPLE_BEFORE_ANI; x += 1) {
    const remainingPrizes = initialPrizes - x;
    const remainingTotal = initialTotal - x;
    rows.push({
      prizesTaken: x,
      emptyTaken: PEOPLE_BEFORE_ANI - x,
      remainingPrizes,
      remainingTotal,
      ratio: summarizeRatio(remainingPrizes, remainingTotal),
      isTarget: fractionsEqual(
        { num: remainingPrizes, den: remainingTotal },
        { num: config.targetNum, den: config.targetDen },
      ),
      comboCount: x + 1,
    });
  }
  return rows;
}
