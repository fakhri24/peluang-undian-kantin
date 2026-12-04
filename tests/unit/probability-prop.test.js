import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { evaluateAniSlots } from "../../src/core/ani-challenge.js";
import { fractionsEqual, gcd, simplifyFraction } from "../../src/core/fraction.js";
import {
  INITIAL_BOX,
  applyDraw,
  computeBoxMetrics,
  countTotal,
} from "../../src/core/lottery-box.js";

const cardArb = fc.constantFrom("drink", "food", "empty");

describe("Property-Based Fuzzing Invariant Peluang (fast-check)", () => {
  it("simplifyFraction selalu mempertahankan nilai pecahan dan penyebut koprima", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 500 }), fc.integer({ min: 1, max: 500 }), (n, d) => {
        const reduced = simplifyFraction(n, d);
        expect(reduced.den).toBeGreaterThan(0);
        expect(fractionsEqual({ num: n, den: d }, reduced)).toBe(true);
        if (reduced.num > 0) {
          expect(gcd(reduced.num, reduced.den)).toBe(1);
        }
      }),
    );
  });

  it("Aturan A selalu mempertahankan n(S) = 15 dan peluang saling lepas P(M) + P(K) = P(Hadiah)", () => {
    fc.assert(
      fc.property(fc.array(cardArb, { minLength: 1, maxLength: 30 }), (sequence) => {
        let box = { ...INITIAL_BOX };
        for (let i = 0; i < sequence.length; i += 1) {
          const res = applyDraw(box, sequence[i], "return-all", i + 1);
          expect(res).not.toBeNull();
          box = res?.nextBox ?? box;
          const metrics = computeBoxMetrics(box);
          expect(metrics.total).toBe(15);
          expect(metrics.probDrink.decimal + metrics.probFood.decimal).toBeCloseTo(
            metrics.probPrize.decimal,
            10,
          );
          expect(metrics.probPrize.decimal + metrics.probEmpty.decimal).toBeCloseTo(1, 10);
        }
      }),
    );
  });

  it("Aturan B selalu menjaga jumlah kertas kosong tetap 5 dan peluang hadiah tidak pernah naik", () => {
    fc.assert(
      fc.property(fc.array(cardArb, { minLength: 1, maxLength: 25 }), (sequence) => {
        let box = { ...INITIAL_BOX };
        let prevPrizeProb = computeBoxMetrics(box).probPrize.decimal;

        for (let i = 0; i < sequence.length; i += 1) {
          const res = applyDraw(box, sequence[i], "return-empty", i + 1);
          if (!res) continue;
          box = res.nextBox;
          const total = countTotal(box);
          const nextPrizeProb = computeBoxMetrics(box).probPrize.decimal;

          expect(box.empty).toBe(5);
          expect(total).toBeGreaterThanOrEqual(5);
          expect(total).toBeLessThanOrEqual(15);
          expect(nextPrizeProb).toBeLessThanOrEqual(prevPrizeProb + 1e-12);
          prevPrizeProb = nextPrizeProb;
        }
      }),
    );
  });

  it("evaluator Dilema Anna konsisten untuk semua susunan 4 slot acak", () => {
    fc.assert(
      fc.property(fc.array(cardArb, { minLength: 4, maxLength: 4 }), (slots) => {
        const prizeCount = slots.filter((c) => c !== "empty").length;
        const evalTwoThirds = evaluateAniSlots(slots, "two-thirds");
        const evalSevenTwelfths = evaluateAniSlots(slots, "seven-twelfths");

        expect(evalTwoThirds.isMatch).toBe(prizeCount === 0);
        expect(evalSevenTwelfths.isMatch).toBe(prizeCount === 3);
      }),
    );
  });
});
