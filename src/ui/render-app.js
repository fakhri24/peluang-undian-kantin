import { TAB_ORDER } from "../core/lab-state.js";
import { renderAniView } from "./ani-view.js";
import { qs } from "./dom.js";
import { renderExperimentView } from "./experiment-view.js";
import { renderReflectionView } from "./reflection-view.js";

/** Label tombol lanjut untuk tiap tahap. */
const NEXT_LABELS = Object.freeze({
  experiment: "Lanjut ke Dilema Anna",
  ani: "Lanjut ke Refleksi Antrean",
  reflection: "",
});

/**
 * Menyinkronkan atribut tema, status layar penuh, dan tombol header.
 * @param {import("../core/lab-state.js").LabAppState} state
 */
function renderHeaderControls(state) {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.dataset.fullscreen = state.isFullscreen ? "on" : "off";

  const themeBtn = qs(document, '[data-ref="theme-toggle"]');
  const isDark = state.theme === "dark";
  themeBtn.textContent = isDark ? "Mode Terang" : "Mode Gelap";
  themeBtn.setAttribute("aria-pressed", String(isDark));

  const fsBtn = qs(document, '[data-ref="fullscreen-toggle"]');
  const fsLabel = qs(fsBtn, '[data-ref="fullscreen-label"]');
  fsLabel.textContent = state.isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh";
  fsBtn.setAttribute("aria-pressed", String(state.isFullscreen));
}

/**
 * Menyinkronkan tab aktif, visibilitas tabpanel, dan navigasi footer.
 * @param {HTMLElement} appRoot
 * @param {import("../core/lab-state.js").LabTab} activeTab
 */
function renderTabsAndFooter(appRoot, activeTab) {
  for (const tabBtn of appRoot.querySelectorAll('[role="tab"]')) {
    if (!(tabBtn instanceof HTMLElement)) continue;
    const isActive = tabBtn.dataset.tab === activeTab;
    tabBtn.dataset.state = isActive ? "active" : "inactive";
    tabBtn.setAttribute("aria-selected", String(isActive));
    tabBtn.tabIndex = isActive ? 0 : -1;
  }

  for (const panel of appRoot.querySelectorAll('[role="tabpanel"]')) {
    if (!(panel instanceof HTMLElement)) continue;
    panel.hidden = panel.dataset.panel !== activeTab;
  }

  const idx = TAB_ORDER.indexOf(activeTab);
  const prevBtn = qs(appRoot, '[data-ref="btn-prev-stage"]');
  const nextBtn = qs(appRoot, '[data-ref="btn-next-stage"]');
  const stepLabel = qs(appRoot, '[data-ref="footer-step-label"]');

  prevBtn.hidden = idx <= 0;
  nextBtn.hidden = idx >= TAB_ORDER.length - 1;
  if (!nextBtn.hidden) {
    nextBtn.textContent = NEXT_LABELS[activeTab];
  }
  stepLabel.textContent = `Tahap ${idx + 1} dari ${TAB_ORDER.length}`;
}

/**
 * Merender seluruh aplikasi satu arah dari state terbaru.
 * @param {HTMLElement} appRoot
 * @param {import("../core/lab-state.js").LabAppState} state
 */
export function renderApp(appRoot, state) {
  renderHeaderControls(state);

  const banner = qs(appRoot, '[data-ref="alert-banner"]');
  banner.dataset.state = state.banner.kind;
  banner.textContent = state.banner.text;

  renderTabsAndFooter(appRoot, state.activeTab);
  renderExperimentView(appRoot, state.experiment);
  renderAniView(appRoot, state.ani);
  renderReflectionView(appRoot, state.reflection);
}
