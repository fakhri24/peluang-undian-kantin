import { formatPercentId } from "./fraction.js";
import { INITIAL_BOX, countPrizes } from "./lottery-box.js";

/**
 * @typedef {"first" | "fifth" | "same"} QueueGuess
 * @typedef {{
 *   position: number,
 *   returnEmptyProb: number,
 *   returnAllProb: number,
 *   returnEmptyPct: string,
 *   returnAllPct: string
 * }} QueuePoint
 * @typedef {{
 *   rounds: number,
 *   winsByPosition: number[]
 * }} QueueSimulation
 * @typedef {{
 *   tone: "success" | "info",
 *   headline: string,
 *   explanation: string
 * }} GuessFeedback
 */

/** Jumlah posisi antrean yang ditampilkan pada grafik refleksi. */
export const MAX_QUEUE_POSITIONS = 10;

/**
 * Menghitung peluang teoretis eksak Orang ke-1 sampai ke-N via distribusi rantai Markov.
 * @param {number} [maxPosition]
 * @returns {QueuePoint[]}
 */
export function computeExactQueueProbabilities(maxPosition = MAX_QUEUE_POSITIONS) {
  const initialPrizes = countPrizes(INITIAL_BOX);
  const emptyCount = INITIAL_BOX.empty;
  const constantProb = initialPrizes / (initialPrizes + emptyCount);

  // Distribusi awal: 100% kotak memiliki tepat 10 kartu hadiah sebelum orang pertama maju.
  let dist = new Array(initialPrizes + 1).fill(0);
  dist[initialPrizes] = 1;

  /** @type {QueuePoint[]} */
  const points = [];

  for (let pos = 1; pos <= maxPosition; pos += 1) {
    let expectedWin = 0;
    const nextDist = new Array(initialPrizes + 1).fill(0);

    for (let r = 0; r <= initialPrizes; r += 1) {
      const stateProb = dist[r];
      if (stateProb === 0) continue;

      const winGivenR = r / (r + emptyCount);
      const loseGivenR = emptyCount / (r + emptyCount);
      expectedWin += stateProb * winGivenR;

      // Jika dapat kosong, jumlah hadiah tetap r; jika dapat hadiah, menyusut ke r - 1.
      nextDist[r] += stateProb * loseGivenR;
      if (r > 0) {
        nextDist[r - 1] += stateProb * winGivenR;
      }
    }

    points.push({
      position: pos,
      returnEmptyProb: expectedWin,
      returnAllProb: constantProb,
      returnEmptyPct: formatPercentId(expectedWin, 1),
      returnAllPct: formatPercentId(constantProb, 1),
    });

    dist = nextDist;
  }

  return points;
}

/**
 * Menjalankan simulasi Monte Carlo sebanyak N ronde antrean pada aturan hanya kosong dikembalikan.
 * @param {number} rounds
 * @param {number} [maxPosition]
 * @param {() => number} [rng]
 * @returns {QueueSimulation}
 */
export function runQueueSimulation(rounds, maxPosition = MAX_QUEUE_POSITIONS, rng = Math.random) {
  const safeRounds = Math.max(0, Math.trunc(rounds));
  const initialPrizes = countPrizes(INITIAL_BOX);
  const emptyCount = INITIAL_BOX.empty;
  const winsByPosition = new Array(maxPosition).fill(0);

  for (let round = 0; round < safeRounds; round += 1) {
    let remainingPrizes = initialPrizes;
    for (let idx = 0; idx < maxPosition; idx += 1) {
      const total = remainingPrizes + emptyCount;
      const winThreshold = remainingPrizes / total;
      if (rng() < winThreshold) {
        winsByPosition[idx] += 1;
        remainingPrizes -= 1;
      }
    }
  }

  return { rounds: safeRounds, winsByPosition };
}

/**
 * Menggabungkan hasil simulasi baru ke akumulasi simulasi sebelumnya.
 * @param {QueueSimulation} prev
 * @param {QueueSimulation} batch
 * @returns {QueueSimulation}
 */
export function mergeQueueSimulations(prev, batch) {
  const maxLen = Math.max(prev.winsByPosition.length, batch.winsByPosition.length);
  const winsByPosition = new Array(maxLen).fill(0);
  for (let i = 0; i < maxLen; i += 1) {
    winsByPosition[i] = (prev.winsByPosition[i] ?? 0) + (batch.winsByPosition[i] ?? 0);
  }
  return {
    rounds: prev.rounds + batch.rounds,
    winsByPosition,
  };
}

/**
 * Memberikan umpan balik pedagogis atas tebakan posisi antrean peserta.
 * @param {QueueGuess} guess
 * @returns {GuessFeedback}
 */
export function evaluateQueueGuess(guess) {
  if (guess === "first") {
    return {
      tone: "success",
      headline: "Tepat sekali! Antre lebih awal memang lebih menguntungkan.",
      explanation:
        "Karena kertas hadiah bisa berkurang sementara 5 kertas kosong tidak pernah berkurang, rasio hadiah di dalam kotak selalu cenderung mengecil untuk pengambil berikutnya.",
    };
  }
  if (guess === "same") {
    return {
      tone: "info",
      headline: "Menarik! Itu benar jika semua kertas dikembalikan atau semua tidak dikembalikan.",
      explanation:
        "Namun pada aturan hanya kertas kosong yang dikembalikan, kotak tidak pernah menjadi lebih baik bagi pengambil belakang—peluangnya justru turun dari 66,7% (Orang ke-1) menjadi 59,6% (Orang ke-5), bahkan tinggal 47,5% pada Orang ke-10.",
    };
  }
  return {
    tone: "info",
    headline: "Ternyata justru sebaliknya: Orang ke-1 punya peluang lebih tinggi.",
    explanation:
      "Hadiah yang diambil orang sebelumnya tidak kembali ke kotak, sedangkan 5 kertas kosong selalu balik lagi. Akibatnya peluang Orang ke-5 turun sekitar 7,1 poin persen (dari 66,7% ke 59,6%) dibanding Orang ke-1.",
  };
}
