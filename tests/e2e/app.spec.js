import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** @param {import("@playwright/test").Page} page */
function attachErrorCollector(page) {
  /** @type {string[]} */
  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

/** @param {import("@playwright/test").Page} page */
async function dismissVisibleToasts(page) {
  const closeButtons = page.locator('[data-action="dismiss-toast"]');
  let guard = 0;
  while ((await closeButtons.count()) > 0 && guard < 10) {
    guard += 1;
    await closeButtons
      .first()
      .click({ timeout: 1500 })
      .catch(() => {});
  }
}

test.describe("Verifikasi End-to-End, Aksesibilitas WCAG, & Audit Visual", () => {
  test("Alur lengkap 3 tahap, KaTeX, Layar Penuh, Dark Mode, Mobile, & 0 pelanggaran Axe", async ({
    page,
  }) => {
    const errors = attachErrorCollector(page);
    await page.setViewportSize({ width: 1280, height: 820 });
    await page.goto("/");

    // Pastikan bebas keterangan meta yang tidak relevan di layar peserta.
    const bodyText = await page.locator("body").innerText();
    expect(bodyText.toLowerCase()).not.toContain("microteaching");
    expect(bodyText.toLowerCase()).not.toContain("lk 3");
    expect(bodyText.toLowerCase()).not.toContain("14.03");
    expect(await page.locator(".katex-error").count()).toBe(0);

    // TAHAP 1: Eksperimen Kotak
    await expect(page.locator('[data-ref="btn-prev-stage"]')).not.toBeVisible();
    await expect(page.locator('[data-ui="card-token"]')).toHaveCount(15);
    await expect(page.locator('[data-ref="metric-total"]')).toHaveText("15");
    await expect(page.locator('[data-ref="metric-prize"]')).toHaveText("10/15");

    // Ambil 1 Minuman Gratis di Aturan B → n(S) turun jadi 14, lalu ambil Kosong → tetap 14
    await page.locator('[data-ref="btn-pick-drink"]').click();
    await expect(page.locator('[data-ref="metric-total"]')).toHaveText("14");
    await expect(page.locator('[data-ref="metric-prize"]')).toHaveText("9/14");

    await page.locator('[data-ref="btn-pick-empty"]').click();
    await expect(page.locator('[data-ref="metric-total"]')).toHaveText("14");
    await expect(page.locator('[data-ui="history-row"]')).toHaveCount(2);

    // Buka Ringkasan Konsep dan pastikan 0 pelanggaran Axe
    await page.locator('[data-ref="concept-disclosure"] summary').click();
    await expect(page.locator('[data-ref="concept-disclosure"]')).toHaveAttribute("open", "");
    expect(await page.locator(".katex-error").count()).toBe(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: "test-results/01-experiment-desktop-light.png",
      fullPage: true,
    });

    // Uji Aturan A (Semua Dikembalikan) → n(S) tetap 15
    await page.locator('[data-action="set-rule"][data-rule="return-all"]').click();
    await dismissVisibleToasts(page);
    await page.locator('[data-ref="btn-pick-drink"]').click();
    await expect(page.locator('[data-ref="metric-total"]')).toHaveText("15");

    // TAHAP 2: Dilema Anna (antrean visual vektor + mini kotak 15 tiket + kartu Anna)
    await page.locator('[data-action="set-tab"][data-tab="ani"]').click();
    await expect(page.locator('[data-ref="panel-ani"]')).toBeVisible();
    await expect(page.locator('[data-ui="ani-mini-token"]')).toHaveCount(15);

    // Uji klik langsung tiket bergambar untuk mengganti kartu Orang ke-1 (drink -> food)
    const firstVoucher = page.locator('[data-action="cycle-ani-slot"][data-slot-index="0"]');
    await expect(firstVoucher).toHaveAttribute("data-card-type", "drink");
    await firstVoucher.click();
    await expect(firstVoucher).toHaveAttribute("data-card-type", "food");

    // Kasus 1: Target 2/3 → ubah semua 4 slot jadi Kosong
    for (let i = 0; i < 4; i += 1) {
      await page
        .locator(`[data-action="set-ani-slot"][data-slot-index="${i}"][data-card="empty"]`)
        .click();
    }
    await expect(page.locator('[data-ref="ani-result-panel"]')).toHaveAttribute(
      "data-state",
      "match",
    );
    await expect(page.locator('[data-ref="ani-anna-card"]')).toHaveAttribute("data-state", "match");
    await expect(page.locator('[data-ref="ani-combo-counter"]')).toHaveText("1 / 1 ditemukan");
    await dismissVisibleToasts(page);

    // Kasus 2: Target 7/12 + buka Jembatan Aljabar & Diagram Jalur
    await page.locator('[data-action="set-ani-case"][data-case="seven-twelfths"]').click();
    await page.locator('[data-ref="ani-bridge-disclosure"] summary').click();
    await expect(page.locator('[data-ref="proof-two-thirds"]')).not.toBeVisible();
    await expect(page.locator('[data-ref="proof-seven-twelfths"]')).toBeVisible();
    await expect(page.locator('[data-ui="path-row"]')).toHaveCount(5);
    await page.locator('[data-action="apply-ani-branch"][data-prizes="3"]').click();
    await expect(page.locator('[data-ref="ani-result-panel"]')).toHaveAttribute(
      "data-state",
      "match",
    );
    await expect(page.locator('[data-ref="ani-combo-counter"]')).toHaveText("1 / 4 ditemukan");
    await dismissVisibleToasts(page);

    expect(await page.locator(".katex-error").count()).toBe(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: "test-results/02-ani-desktop-light.png",
      fullPage: true,
    });

    // TAHAP 3: Refleksi Antrean
    await page.locator('[data-action="set-tab"][data-tab="reflection"]').click();
    await expect(page.locator('[data-ref="panel-reflection"]')).toBeVisible();
    await page.locator('[data-action="pick-guess"][data-guess="first"]').click();
    await expect(page.locator('[data-ref="proof-trigger-row"]')).not.toBeVisible();
    await expect(page.locator('[data-ref="btn-next-stage"]')).not.toBeVisible();
    await expect(page.locator('[data-ref="queue-proof-card"]')).toBeVisible();
    await expect(page.locator('[data-ui="queue-svg"]')).toBeVisible();

    await page.locator('[data-action="run-sim"][data-rounds="100"]').click();
    await expect(page.locator('[data-ref="sim-status-label"]')).toContainText("100 ronde");
    await expect(page.locator('[data-ui="queue-svg"] circle')).toHaveCount(10);

    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: "test-results/03-reflection-desktop-light.png",
      fullPage: true,
    });

    // Mode Gelap & Uji tombol Layar Penuh (Fullscreen API)
    await page.locator('[data-action="toggle-theme"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: "test-results/04-reflection-dark.png", fullPage: true });

    const fsBtn = page.locator('[data-action="toggle-fullscreen"]');
    await expect(fsBtn).toBeVisible();
    await expect(page.locator('[data-ref="fullscreen-label"]')).toHaveText("Layar Penuh");
    await fsBtn.click();
    await dismissVisibleToasts(page);
    const isNowFs = await page.evaluate(() => Boolean(document.fullscreenElement));
    if (isNowFs) {
      await expect(page.locator("html")).toHaveAttribute("data-fullscreen", "on");
      await expect(page.locator('[data-ref="fullscreen-label"]')).toHaveText("Keluar Layar Penuh");
      await fsBtn.click();
      await expect(page.locator("html")).toHaveAttribute("data-fullscreen", "off");
    }

    await page.locator('[data-action="set-tab"][data-tab="experiment"]').click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: "test-results/05-experiment-dark.png", fullPage: true });

    await page.locator('[data-action="set-tab"][data-tab="ani"]').click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: "test-results/08-ani-dark.png", fullPage: true });
    await page.locator('[data-action="set-tab"][data-tab="experiment"]').click();

    // Mobile 390x844 (Light Mode)
    await page.locator('[data-action="toggle-theme"]').click();
    await dismissVisibleToasts(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0));

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.screenshot({ path: "test-results/06-mobile-experiment.png", fullPage: true });

    await page.locator('[data-action="set-tab"][data-tab="ani"]').click();
    await page.evaluate(() => window.scrollTo(0, 0));
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.screenshot({ path: "test-results/07-mobile-ani.png", fullPage: true });

    expect(errors).toEqual([]);
  });
});
