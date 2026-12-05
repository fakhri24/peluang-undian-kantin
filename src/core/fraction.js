/**
 * @typedef {{ num: number, den: number }} Fraction
 * @typedef {{
 *   num: number,
 *   den: number,
 *   reducedNum: number,
 *   reducedDen: number,
 *   rawText: string,
 *   reducedText: string,
 *   percentText: string,
 *   decimal: number,
 *   canSimplify: boolean
 * }} RatioSummary
 */

/**
 * Menghitung faktor persekutuan terbesar dari dua bilangan bulat non-negatif.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
export function gcd(a, b) {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x === 0 ? 1 : x;
}

/**
 * Menyederhanakan pecahan ke bentuk paling sederhana dengan penyebut positif.
 * @param {number} num
 * @param {number} den
 * @returns {Fraction}
 */
export function simplifyFraction(num, den) {
  if (den === 0) {
    throw new Error("Penyebut pecahan tidak boleh nol.");
  }
  const sign = den < 0 ? -1 : 1;
  const normalizedNum = Math.trunc(num) * sign;
  const normalizedDen = Math.abs(Math.trunc(den));
  if (normalizedNum === 0) {
    return { num: 0, den: 1 };
  }
  const divisor = gcd(normalizedNum, normalizedDen);
  return {
    num: normalizedNum / divisor,
    den: normalizedDen / divisor,
  };
}

/**
 * Membandingkan kesamaan nilai dua pecahan secara eksak tanpa galat floating-point.
 * @param {Fraction} left
 * @param {Fraction} right
 * @returns {boolean}
 */
export function fractionsEqual(left, right) {
  if (left.den === 0 || right.den === 0) return false;
  return left.num * right.den === right.num * left.den;
}

/**
 * Memformat nilai rasio [0, 1] ke persen dengan koma desimal Bahasa Indonesia.
 * @param {number} ratio
 * @param {number} [digits]
 * @returns {string}
 */
export function formatPercentId(ratio, digits = 1) {
  const pct = ratio * 100;
  return `${pct.toFixed(digits).replace(".", ",")}%`;
}

/**
 * Menghasilkan ringkasan lengkap pecahan mentah, bentuk sederhana, dan persentase.
 * @param {number} num
 * @param {number} den
 * @returns {RatioSummary}
 */
export function summarizeRatio(num, den) {
  const reduced = simplifyFraction(num, den);
  const decimal = num / den;
  const rawText = `${num}/${den}`;
  const reducedText = reduced.den === 1 ? String(reduced.num) : `${reduced.num}/${reduced.den}`;
  const canSimplify = reduced.num !== num || reduced.den !== den;

  return {
    num,
    den,
    reducedNum: reduced.num,
    reducedDen: reduced.den,
    rawText,
    reducedText,
    percentText: formatPercentId(decimal, 1),
    decimal,
    canSimplify,
  };
}
