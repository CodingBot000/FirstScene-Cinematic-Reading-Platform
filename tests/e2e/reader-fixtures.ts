import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

export async function startReadingSession(page: Page) {
  const origin = new URL(test.info().project.use.baseURL!).origin;
  const response = await page.request.post("/api/v1/session", {
    headers: { origin },
    data: {},
  });
  expect(response.status()).toBe(200);
}

export async function dispatchReaderDeparture(page: Page, beatId?: string) {
  if (beatId) {
    await expect(page.locator(".fs-reader")).toHaveAttribute(
      "data-active-beat",
      beatId,
    );
    await expect
      .poll(() =>
        page.evaluate((id) => {
          const cache = JSON.parse(
            localStorage.getItem("firstscene:cache:v1") ?? "{}",
          );
          const story = id.startsWith("tide-") ? "tide-station" : "post-office";
          return cache.anchors?.[story]?.beatId;
        }, beatId),
      )
      .toBe(beatId);
  }
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent("pagehide")),
  );
}

export async function waitForReaderScrollToSettle(page: Page) {
  // WebKit may deliver one trusted wheel gesture over several frames.
  await page.evaluate(async () => {
    let previous = scrollY,
      stable = 0;
    for (let i = 0; i < 120; i++) {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      if (scrollY === previous) stable++;
      else {
        previous = scrollY;
        stable = 0;
      }
      if (stable >= 6) return;
    }
    throw new Error("TRUSTED_SCROLL_DID_NOT_SETTLE");
  });
}
