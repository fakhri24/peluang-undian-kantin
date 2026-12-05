import {
  ANI_CASES,
  PEOPLE_BEFORE_ANI,
  evaluateAniSlots,
  listValidCombinations,
} from "../core/ani-challenge.js";
import { isValidCardType, isValidCaseId } from "../core/lab-state.js";
import { CARD_TYPES } from "../core/lottery-box.js";
import { showToast } from "./toast.js";

/**
 * Menyusun susunan 4 slot contoh berdasarkan jumlah kartu Minuman, Makanan, dan Kosong.
 * @param {number} drinkCount
 * @param {number} foodCount
 * @param {number} emptyCount
 * @returns {import("../core/lottery-box.js").CardType[]}
 */
function buildSlotArray(drinkCount, foodCount, emptyCount) {
  /** @type {import("../core/lottery-box.js").CardType[]} */
  const slots = [];
  for (let i = 0; i < drinkCount; i += 1) slots.push("drink");
  for (let i = 0; i < foodCount; i += 1) slots.push("food");
  for (let i = 0; i < emptyCount; i += 1) slots.push("empty");
  return slots.slice(0, PEOPLE_BEFORE_ANI);
}

/**
 * Mencatat kombinasi baru ke daftar temuan bila susunan 4 slot tepat memenuhi target kasus.
 * @param {import("../core/lab-state.js").AniState} prevAni
 * @param {import("../core/lottery-box.js").CardType[]} nextSlots
 * @returns {{ nextAni: import("../core/lab-state.js").AniState, newlyFound: boolean }}
 */
function applySlotsWithDiscovery(prevAni, nextSlots) {
  const evaluation = evaluateAniSlots(nextSlots, prevAni.caseId);
  const currentList = prevAni.discoveredKeys[prevAni.caseId];
  const isNew = evaluation.isMatch && !currentList.includes(evaluation.comboKey);

  const nextList = isNew ? [...currentList, evaluation.comboKey] : currentList;
  return {
    newlyFound: isNew,
    nextAni: {
      ...prevAni,
      slots: nextSlots,
      discoveredKeys: {
        ...prevAni.discoveredKeys,
        [prevAni.caseId]: nextList,
      },
    },
  };
}

/**
 * Membuat kumpulan handler aksi interaktif untuk Tahap 2 (Dilema Anna).
 * @param {ReturnType<typeof import("../core/store.js").createStore<import("../core/lab-state.js").LabAppState>>} store
 */
export function createAniActions(store) {
  /**
   * Menerapkan susunan slot baru dan menampilkan toast bila kombinasi valid baru ditemukan.
   * @param {import("../core/lottery-box.js").CardType[]} nextSlots
   */
  function commitSlots(nextSlots) {
    let foundFresh = false;
    let totalFound = 0;
    let totalNeeded = 1;
    let targetLabel = "";

    store.setState((prev) => {
      const { nextAni, newlyFound } = applySlotsWithDiscovery(prev.ani, nextSlots);
      foundFresh = newlyFound;
      totalFound = nextAni.discoveredKeys[nextAni.caseId].length;
      totalNeeded = listValidCombinations(nextAni.caseId).length;
      targetLabel = ANI_CASES[nextAni.caseId].targetText;
      return { ...prev, ani: nextAni };
    });

    if (foundFresh) {
      const allDone = totalFound === totalNeeded;
      showToast(
        allDone ? "Semua kombinasi ditemukan!" : "Kombinasi valid ditemukan!",
        `Target ${targetLabel} terpenuhi (${totalFound}/${totalNeeded} kombinasi).`,
        "success",
      );
    }
  }

  return {
    /** @param {HTMLElement} trigger */
    "set-ani-case"(trigger) {
      const nextCase = trigger.dataset.case;
      if (!isValidCaseId(nextCase)) return;
      store.setState((prev) => ({
        ...prev,
        ani: {
          ...prev.ani,
          caseId: nextCase,
          slots: ["drink", "food", "empty", "empty"],
        },
      }));
    },

    /** @param {HTMLElement} trigger */
    "set-ani-slot"(trigger) {
      const slotIndex = Number(trigger.dataset.slotIndex);
      const card = trigger.dataset.card;
      if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= PEOPLE_BEFORE_ANI) return;
      if (!isValidCardType(card)) return;

      const currentSlots = [...store.getState().ani.slots];
      currentSlots[slotIndex] = card;
      commitSlots(currentSlots);
    },

    /** @param {HTMLElement} trigger */
    "cycle-ani-slot"(trigger) {
      const slotIndex = Number(trigger.dataset.slotIndex);
      if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= PEOPLE_BEFORE_ANI) return;

      const currentSlots = [...store.getState().ani.slots];
      const currentIdx = CARD_TYPES.indexOf(currentSlots[slotIndex]);
      const nextCard = CARD_TYPES[(currentIdx + 1) % CARD_TYPES.length];
      currentSlots[slotIndex] = nextCard;
      commitSlots(currentSlots);
    },

    /** @param {HTMLElement} trigger */
    "apply-ani-branch"(trigger) {
      const prizes = Number(trigger.dataset.prizes);
      if (!Number.isInteger(prizes) || prizes < 0 || prizes > PEOPLE_BEFORE_ANI) return;
      commitSlots(buildSlotArray(prizes, 0, PEOPLE_BEFORE_ANI - prizes));
    },

    /** @param {HTMLElement} trigger */
    "apply-ani-combo"(trigger) {
      const d = Number(trigger.dataset.drink);
      const f = Number(trigger.dataset.food);
      const e = Number(trigger.dataset.empty);
      if (d + f + e !== PEOPLE_BEFORE_ANI) return;
      commitSlots(buildSlotArray(d, f, e));
    },

    "reset-ani-slots"() {
      store.setState((prev) => ({
        ...prev,
        ani: {
          ...prev.ani,
          slots: ["drink", "food", "empty", "empty"],
        },
      }));
    },
  };
}
