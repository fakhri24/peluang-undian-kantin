import { TAB_ORDER, createInitialState, isValidTab } from "./core/lab-state.js";
import { createStore } from "./core/store.js";
import { qs, renderMathInContainer } from "./ui/dom.js";
import { attachErrorBoundary } from "./ui/error-boundary.js";
import { createLabActions } from "./ui/lab-actions.js";
import { renderApp } from "./ui/render-app.js";

const THEME_KEY = "undian-kantin-theme-v1";
const PROJECTOR_KEY = "undian-kantin-projector-v1";

/**
 * Membaca preferensi tema tersimpan secara aman dengan nilai baku mode terang.
 * @returns {"light" | "dark"}
 */
function loadSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

/**
 * Membaca preferensi Mode Proyektor tersimpan secara aman.
 * @returns {boolean}
 */
function loadSavedProjector() {
  try {
    return localStorage.getItem(PROJECTOR_KEY) === "on";
  } catch {
    return false;
  }
}

/**
 * Menyimpan preferensi tampilan lokal secara aman tanpa mematahkan mode privat.
 * @param {"light" | "dark"} theme
 * @param {boolean} projectorMode
 */
function saveDisplayPrefs(theme, projectorMode) {
  try {
    localStorage.setItem(THEME_KEY, theme);
    localStorage.setItem(PROJECTOR_KEY, projectorMode ? "on" : "off");
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi oleh kebijakan peramban.
  }
}

/**
 * Menentukan indeks tab berikutnya berdasarkan tombol arah papan ketik.
 * @param {string} key
 * @param {number} idx
 * @returns {number}
 */
function resolveNextTabIndex(key, idx) {
  if (key === "ArrowRight") return (idx + 1) % TAB_ORDER.length;
  if (key === "ArrowLeft") return (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
  if (key === "Home") return 0;
  if (key === "End") return TAB_ORDER.length - 1;
  return -1;
}

/**
 * Mengaktifkan navigasi papan ketik (ArrowLeft/ArrowRight/Home/End) pada daftar tab.
 * @param {HTMLElement} appRoot
 * @param {ReturnType<typeof createStore<import("./core/lab-state.js").LabAppState>>} store
 * @param {AbortSignal} signal
 */
function attachTabKeyboardNav(appRoot, store, signal) {
  const tablist = qs(appRoot, '[data-ref="stage-tablist"]');
  tablist.addEventListener(
    "keydown",
    (event) => {
      if (!(event.target instanceof HTMLElement)) return;
      const tabId = event.target.dataset.tab;
      if (!isValidTab(tabId)) return;

      const nextIdx = resolveNextTabIndex(event.key, TAB_ORDER.indexOf(tabId));
      if (nextIdx < 0) return;

      event.preventDefault();
      const targetTab = TAB_ORDER[nextIdx];
      store.setState((prev) => ({ ...prev, activeTab: targetTab }));
      const targetEl = tablist.querySelector(`[data-tab="${targetTab}"]`);
      if (targetEl instanceof HTMLElement) targetEl.focus();
    },
    { signal },
  );
}

const appRoot = document.getElementById("app");
if (!(appRoot instanceof HTMLElement)) {
  throw new Error("Kontainer akar #app tidak ditemukan di dokumen.");
}

const lifecycleController = new AbortController();
const { signal } = lifecycleController;

const store = createStore(createInitialState(loadSavedTheme(), loadSavedProjector()));
const actions = createLabActions(store);

store.subscribe(
  (nextState) => {
    saveDisplayPrefs(nextState.theme, nextState.projectorMode);
    renderApp(appRoot, nextState);
  },
  { signal },
);

document.body.addEventListener(
  "click",
  (event) => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest("[data-action]");
    if (!(trigger instanceof HTMLElement)) return;
    const actionName = trigger.dataset.action;
    if (actionName && Object.hasOwn(actions, actionName)) {
      actions[actionName](trigger);
    }
  },
  { signal },
);

attachTabKeyboardNav(appRoot, store, signal);

attachErrorBoundary((message) => {
  store.setState((prev) => ({ ...prev, banner: { kind: "error", text: message } }));
}, signal);

renderApp(appRoot, store.getState());
renderMathInContainer(appRoot);

window.addEventListener(
  "load",
  () => {
    renderMathInContainer(appRoot);
  },
  { once: true, signal },
);
