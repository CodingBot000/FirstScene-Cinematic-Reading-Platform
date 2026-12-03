import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { SYNC_KEY } from "../../apps/web/features/reading-sync/outbox";

export function resumePrompt(page: Page) {
  return page.getByRole("dialog", { name: "마지막 읽은 위치에서 시작할까요?" });
}

export async function confirmResume(page: Page) {
  await resumePrompt(page)
    .getByRole("button", { name: "확인", exact: true })
    .click();
}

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

export async function waitForSettingsSaved(page: Page, fontSize: number) {
  await expect
    .poll(async () => {
      const result = await page.request.get("/api/v1/me");
      if (!result.ok()) return null;
      const { preferences } = await result.json();
      const pending = await page.evaluate(
        (key) =>
          JSON.parse(localStorage.getItem(key) ?? "{}").queue?.length ?? 0,
        SYNC_KEY,
      );
      return { fontSize: preferences.fontSize, pending };
    })
    .toEqual({ fontSize, pending: 0 });
}
