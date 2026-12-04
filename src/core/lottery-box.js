import { summarizeRatio } from "./fraction.js";

/**
 * @typedef {"drink" | "food" | "empty"} CardType
 * @typedef {"return-all" | "return-empty"} DrawRule
 * @typedef {{ drink: number, food: number, empty: number }} BoxCounts
 * @typedef {{ total: number, prizes: number, drink: number, food: number, empty: number, probDrink: import("./fraction.js").RatioSummary, probFood: import("./fraction.js").RatioSummary, probPrize: import("./fraction.js").RatioSummary, probEmpty: import("./fraction.js").RatioSummary }} BoxMetrics
 * @typedef {{ step: number, drawn: CardType, rule: DrawRule, returned: boolean, beforeTotal: number, afterTotal: number, afterPrizes: number, nextProbPrize: import("./fraction.js").RatioSummary }} DrawRecord
 * @typedef {{ index: number, type: CardType, status: "in-box" | "taken" }} CardToken
 */

/** Komposisi awal kotak undian kantin sekolah (total 15 kertas). */
export const INITIAL_BOX = Object.freeze({ drink: 6, food: 4, empty: 5 });

/** Daftar urutan jenis kartu standar untuk iterasi yang konsisten. */
export const CARD_TYPES = Object.freeze(/** @type {const} */ (["drink", "food", "empty"]));

/** Metadata label Bahasa Indonesia tiap jenis kartu undian. */
export const CARD_INFO = Object.freeze({
  drink: Object.freeze({
    label: "Minuman Gratis",
    shortLabel: "Minuman",
    code: "M",
    isPrize: true,
  }),
  food: Object.freeze({ label: "Makanan Gratis", shortLabel: "Makanan", code: "K", isPrize: true }),
  empty: Object.freeze({ label: "Kertas Kosong", shortLabel: "Kosong", code: "Z", isPrize: false }),
});

/**
 * Menghitung jumlah seluruh kartu yang berada di dalam kotak saat ini.
 * @param {BoxCounts} box
 * @returns {number}
 */
export function countTotal(box) {
  return box.drink + box.food + box.empty;
}

/**
 * Menghitung jumlah kartu hadiah (Minuman atau Makanan) yang tersisa.
 * @param {BoxCounts} box
 * @returns {number}
 */
export function countPrizes(box) {
  return box.drink + box.food;
}

/**
 * Menghitung seluruh metrik ruang sampel dan peluang saling lepas dari isi kotak.
 * @param {BoxCounts} box
 * @returns {BoxMetrics}
 */
export function computeBoxMetrics(box) {
  const total = countTotal(box);
  const prizes = countPrizes(box);
  return {
    total,
    prizes,
    drink: box.drink,
    food: box.food,
    empty: box.empty,
    probDrink: summarizeRatio(box.drink, total),
    probFood: summarizeRatio(box.food, total),
    probPrize: summarizeRatio(prizes, total),
    probEmpty: summarizeRatio(box.empty, total),
  };
}

/**
 * Menentukan apakah kartu yang terambil dikembalikan lagi ke kotak sesuai aturan aktif.
 * @param {CardType} cardType
 * @param {DrawRule} rule
 * @returns {boolean}
 */
export function isCardReturned(cardType, rule) {
  if (rule === "return-all") return true;
  return cardType === "empty";
}

/**
 * Memilih satu kartu secara acak berbobot sesuai sisa kartu di dalam kotak.
 * @param {BoxCounts} box
 * @param {number} [randomValue]
 * @returns {CardType}
 */
export function pickRandomCard(box, randomValue = Math.random()) {
  const total = countTotal(box);
  if (total <= 0) {
    throw new Error("Kotak undian kosong dan tidak memiliki kartu tersisa.");
  }
  // Batasi angka acak ke rentang [0, 1) agar indeks selalu valid.
  const clamped = Math.min(Math.max(randomValue, 0), 0.9999999999);
  const ticket = Math.floor(clamped * total);

  if (ticket < box.drink) return "drink";
  if (ticket < box.drink + box.food) return "food";
  return "empty";
}

/**
 * Menerapkan satu kali pengambilan kartu dan menghasilkan kotak baru beserta catatan riwayat.
 * @param {BoxCounts} box
 * @param {CardType} cardType
 * @param {DrawRule} rule
 * @param {number} step
 * @returns {{ nextBox: BoxCounts, record: DrawRecord } | null}
 */
export function applyDraw(box, cardType, rule, step) {
  if (box[cardType] <= 0) return null;

  const returned = isCardReturned(cardType, rule);
  /** @type {BoxCounts} */
  const nextBox = { drink: box.drink, food: box.food, empty: box.empty };
  if (!returned) {
    nextBox[cardType] -= 1;
  }

  const afterMetrics = computeBoxMetrics(nextBox);
  /** @type {DrawRecord} */
  const record = {
    step,
    drawn: cardType,
    rule,
    returned,
    beforeTotal: countTotal(box),
    afterTotal: afterMetrics.total,
    afterPrizes: afterMetrics.prizes,
    nextProbPrize: afterMetrics.probPrize,
  };
  return { nextBox, record };
}

/**
 * Menyusun 15 token visual kotak tetap agar siswa melihat kartu mana yang keluar vs tetap.
 * @param {BoxCounts} box
 * @returns {CardToken[]}
 */
export function buildCardTokens(box) {
  /** @type {CardToken[]} */
  const tokens = [];
  let cursor = 1;

  for (const type of CARD_TYPES) {
    const initialQty = INITIAL_BOX[type];
    const currentQty = box[type];
    for (let i = 0; i < initialQty; i += 1) {
      tokens.push({ index: cursor, type, status: i < currentQty ? "in-box" : "taken" });
      cursor += 1;
    }
  }
  return tokens;
}
