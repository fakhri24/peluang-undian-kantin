import { describe, expect, it } from "vitest";
import {
  buildPathDiagramData,
  evaluateAniSlots,
  listValidCombinations,
} from "../../src/core/ani-challenge.js";
import {
  formatPercentId,
  fractionsEqual,
  gcd,
  simplifyFraction,
  summarizeRatio,
} from "../../src/core/fraction.js";
import { createInitialState, isValidTab } from "../../src/core/lab-state.js";
import {
  INITIAL_BOX,
  applyDraw,
  buildCardTokens,
  computeBoxMetrics,
  pickRandomCard,
} from "../../src/core/lottery-box.js";
import {
  computeExactQueueProbabilities,
  evaluateQueueGuess,
  mergeQueueSimulations,
  runQueueSimulation,
} from "../../src/core/queue-reflection.js";
import { createStore } from "../../src/core/store.js";

describe("Mesin Pecahan & Rasio", () => {
  it("menyederhanakan pecahan dan memformat persen Indonesia secara akurat", () => {
    expect(gcd(10, 15)).toBe(5);
    expect(simplifyFraction(10, 15)).toEqual({ num: 2, den: 3 });
    expect(fractionsEqual({ num: 10, den: 15 }, { num: 2, den: 3 })).toBe(true);
    expect(formatPercentId(2 / 3)).toBe("66,7%");

    const summary = summarizeRatio(10, 15);
    expect(summary.rawText).toBe("10/15");
    expect(summary.reducedText).toBe("2/3");
    expect(summary.canSimplify).toBe(true);
  });
});

describe("Simulasi Kotak Undian (Aturan A vs Aturan B)", () => {
  it("menjaga n(S) = 15 pada Aturan A saat mengambil hadiah maupun kosong", () => {
    const step1 = applyDraw(INITIAL_BOX, "drink", "return-all", 1);
    expect(step1).not.toBeNull();
    expect(step1?.record.returned).toBe(true);
    expect(step1?.record.afterTotal).toBe(15);
    expect(step1?.nextBox).toEqual(INITIAL_BOX);
  });

  it("mengurangi n(S) saat hadiah diambil pada Aturan B, tetapi tetap saat kosong diambil", () => {
    const step1 = applyDraw(INITIAL_BOX, "drink", "return-empty", 1);
    expect(step1?.record.returned).toBe(false);
    expect(step1?.record.afterTotal).toBe(14);
    expect(step1?.record.nextProbPrize.rawText).toBe("9/14");

    const step2 = applyDraw(step1?.nextBox ?? INITIAL_BOX, "empty", "return-empty", 2);
    expect(step2?.record.returned).toBe(true);
    expect(step2?.record.afterTotal).toBe(14);
    expect(step2?.nextBox.empty).toBe(5);
  });

  it("menghasilkan 15 token visual dengan status in-box dan taken yang akurat", () => {
    const box = { drink: 4, food: 3, empty: 5 };
    const tokens = buildCardTokens(box);
    expect(tokens).toHaveLength(15);
    expect(tokens.filter((t) => t.status === "in-box")).toHaveLength(12);
    expect(tokens.filter((t) => t.status === "taken")).toHaveLength(3);
  });

  it("memilih kartu acak berbobot secara deterministik berdasarkan nilai rng", () => {
    expect(pickRandomCard(INITIAL_BOX, 0.0)).toBe("drink");
    expect(pickRandomCard(INITIAL_BOX, 0.39)).toBe("drink");
    expect(pickRandomCard(INITIAL_BOX, 0.41)).toBe("food");
    expect(pickRandomCard(INITIAL_BOX, 0.7)).toBe("empty");
    expect(computeBoxMetrics(INITIAL_BOX).probPrize.reducedText).toBe("2/3");
  });
});

describe("Penalaran Terbalik Dilema Anna", () => {
  it("menemukan solusi tunggal (4 kosong) untuk target 2/3", () => {
    const combos = listValidCombinations("two-thirds");
    expect(combos).toHaveLength(1);
    expect(combos[0].key).toBe("0-0-4");

    const matchEval = evaluateAniSlots(["empty", "empty", "empty", "empty"], "two-thirds");
    expect(matchEval.isMatch).toBe(true);
    expect(matchEval.aniMetrics.probPrize.reducedText).toBe("2/3");

    const missEval = evaluateAniSlots(["drink", "empty", "empty", "empty"], "two-thirds");
    expect(missEval.isMatch).toBe(false);
    expect(missEval.aniMetrics.probPrize.rawText).toBe("9/14");
  });

  it("menemukan 4 kombinasi hadiah valid (x = 3) untuk target 7/12", () => {
    const combos = listValidCombinations("seven-twelfths");
    expect(combos).toHaveLength(4);
    expect(combos.map((c) => c.key)).toEqual(["3-0-1", "2-1-1", "1-2-1", "0-3-1"]);

    const pathRows = buildPathDiagramData("seven-twelfths");
    expect(pathRows).toHaveLength(5);
    expect(pathRows.filter((row) => row.isTarget).map((row) => row.prizesTaken)).toEqual([3]);
  });
});

describe("Refleksi Peluang Urutan Antrean & Store", () => {
  it("menghitung peluang eksak rantai Markov yang menurun monoton dari Orang ke-1 ke ke-10", () => {
    const points = computeExactQueueProbabilities(10);
    expect(points).toHaveLength(10);
    expect(points[0].returnEmptyProb).toBeCloseTo(2 / 3, 10);
    expect(points[1].returnEmptyProb).toBeCloseTo(41 / 63, 10);
    expect(points[4].returnEmptyPct).toBe("59,6%");
    expect(points[9].returnEmptyPct).toBe("47,5%");

    for (let i = 1; i < points.length; i += 1) {
      expect(points[i].returnEmptyProb).toBeLessThan(points[i - 1].returnEmptyProb);
      expect(points[i].returnAllProb).toBeCloseTo(2 / 3, 10);
    }
  });

  it("menggabungkan simulasi Monte Carlo dan mengevaluasi tebakan dengan benar", () => {
    const batchA = runQueueSimulation(100, 10, () => 0.1);
    const batchB = runQueueSimulation(50, 10, () => 0.99);
    const merged = mergeQueueSimulations(batchA, batchB);
    expect(merged.rounds).toBe(150);
    expect(merged.winsByPosition[0]).toBe(100);
    expect(evaluateQueueGuess("first").tone).toBe("success");
    expect(evaluateQueueGuess("same").tone).toBe("info");
  });

  it("menjalankan store EventTarget dan membersihkan langganan via AbortController", () => {
    const store = createStore(createInitialState());
    const controller = new AbortController();
    let calls = 0;

    store.subscribe(
      () => {
        calls += 1;
      },
      { signal: controller.signal },
    );

    store.setState((prev) => ({ ...prev, activeTab: "ani" }));
    expect(calls).toBe(1);
    expect(isValidTab(store.getState().activeTab)).toBe(true);

    controller.abort();
    store.setState((prev) => ({ ...prev, activeTab: "reflection" }));
    expect(calls).toBe(1);
  });
});
