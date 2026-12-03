import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { confirmResume, resumePrompt } from "./reader-fixtures";

const progressPath = "/api/v1/progress/post-office";

async function positionAt(page: Page, beatId: string, fraction: number) {
  await page.locator("#" + beatId).evaluate((element, portion) => {
    const rect = element.getBoundingClientRect();
    scrollTo({
      top: scrollY + rect.top + rect.height * portion - innerHeight * 0.42,
      behavior: "instant",
    });
  }, fraction);
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-beat",
    beatId,
  );
}

function readLocalPosition(page: Page) {
  return page.evaluate(() => {
    const cache = JSON.parse(
      localStorage.getItem("firstscene:cache:v1") ?? "{}",
    );
    return cache.anchors?.["post-office"] ?? null;
  });
}

async function progressFor(page: Page) {
  const response = await page.request.get("/api/v1/me");
  expect(response.status()).toBe(200);
  return (await response.json()).progress;
}

test("sentence bookmark tooltips close on pointer leave after save and remove", async ({
  page,
}) => {
  await page.goto("/read/post-office");
  const row = page.locator("#mail-s01-b01").locator("..");
  const button = row.locator(".fs-beat-bookmark");
  const tooltip = row.locator(".fs-tooltip");
  await expect(button).toBeEnabled();
  for (const [label, next] of [
    ["이 문장 저장", "이 문장 저장 해제"],
    ["이 문장 저장 해제", "이 문장 저장"],
  ]) {
    await expect(button).toHaveAccessibleName(label);
    await button.hover();
    await expect(tooltip).toHaveText(label);
    await expect(tooltip).toHaveCSS("visibility", "visible");
    await button.click();
    await expect(button).toHaveAccessibleName(next);
    await page.mouse.move(4, 4);
    await expect(tooltip).toHaveCSS("visibility", "hidden");
  }
  await page.getByRole("button", { name: "설정", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await expect(tooltip).toHaveCSS("visibility", "visible");
});

test("scroll checkpoints stay local until leaving and bookmark saves remain immediate", async ({
  page,
  baseURL,
}) => {
  const session = await page.request.post("/api/v1/session", {
    headers: { origin: new URL(baseURL!).origin },
    data: {},
  });
  expect(session.status()).toBe(200);
  const requests: string[] = [];
  page.on("request", (req) => {
    if (req.method() === "PUT" && new URL(req.url()).pathname === progressPath)
      requests.push(req.postDataJSON().operationId);
  });

  await page.goto("/read/post-office");
  await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
  expect(await progressFor(page)).toEqual([]);
  await expect(page.locator(".fs-save-status")).toHaveCount(0);
  const id = "mail-s02-b02";
  await positionAt(page, id, 0.3);
  await expect
    .poll(async () => (await readLocalPosition(page))?.beatId)
    .toBe(id);
  const bookmarkResponse = page.waitForResponse(
    (res) =>
      res.url().includes("/api/v1/bookmarks/post-office/" + id) &&
      res.request().method() === "PUT" &&
      res.status() === 200,
  );
  await page
    .locator("#" + id)
    .locator("..")
    .getByRole("button", { name: "이 문장 저장", exact: true })
    .click();
  await bookmarkResponse;

  const checkpoint = await readLocalPosition(page);
  await positionAt(page, id, 0.74);
  // Wait beyond the former 5-second server timer and the 200ms local sampling interval.
  await page.waitForTimeout(5300);
  expect(await readLocalPosition(page)).toEqual(checkpoint);
  expect(requests).toEqual([]);
  expect(await progressFor(page)).toEqual([]);

  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    Reflect.deleteProperty(document, "visibilityState");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect
    .poll(async () => (await readLocalPosition(page))?.fraction)
    .toBeGreaterThan(0.69);
  expect(requests).toEqual([]);
  expect(await progressFor(page)).toEqual([]);
  await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
  await expect(page.locator(".fs-save-status")).toHaveCount(0);

  await Promise.all([
    page.waitForURL(new URL("/", baseURL).href),
    page.getByRole("link", { name: "홈", exact: true }).click(),
  ]);
  await expect.poll(async () => (await progressFor(page))[0]?.beatId).toBe(id);
  const [saved] = await progressFor(page);
  expect(saved.fraction).toBeCloseTo(0.74, 1);
  expect(saved.revision).toBe(1);
  expect(requests).toHaveLength(1);
});

test("native reload preserves and transmits the exit position once", async ({
  page,
}) => {
  await page.goto("/read/post-office");
  await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
  await expect(page.locator(".fs-save-status")).toHaveCount(0);
  const id = "mail-s03-b02";
  await positionAt(page, id, 0.27);
  await expect
    .poll(async () => (await readLocalPosition(page))?.beatId)
    .toBe(id);
  await positionAt(page, id, 0.71);
  // Fast second movement in the current beat is sampled at document exit.
  await page.reload();
  await expect(resumePrompt(page)).toBeVisible();
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-scene",
    "mail-s01",
  );
  await confirmResume(page);
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-beat",
    id,
  );
  await expect
    .poll(async () => {
      const response = await page.request.get("/api/v1/me");
      return response.ok() ? (await response.json()).progress[0] : null;
    })
    .toMatchObject({ beatId: id, revision: 1 });
  const [saved] = await progressFor(page);
  expect(saved.fraction).toBeCloseTo(0.71, 1);
});

test("browser Back from an internal reader route saves exactly one progress revision", async ({
  page,
}) => {
  await page.goto("/stories/post-office");
  await page.getByRole("link", { name: /첫 장면 읽기/ }).click();
  await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
  await expect(page.locator(".fs-save-status")).toHaveCount(0);
  const id = "mail-s03-b03";
  await positionAt(page, id, 0.52);
  await expect
    .poll(async () => (await readLocalPosition(page))?.beatId)
    .toBe(id);
  expect((await page.request.get("/api/v1/me")).status()).toBe(401);
  await page.goBack();
  await expect(page).toHaveURL(/\/stories\/post-office$/);
  await expect
    .poll(async () => {
      const response = await page.request.get("/api/v1/me");
      return response.ok() ? (await response.json()).progress[0] : null;
    })
    .toMatchObject({ beatId: id, revision: 1 });
});

test("keyboard skip to the body preserves the resumed paragraph and fraction", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/read/post-office");
  await expect(page.locator(".reader-page")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
  const beat = "mail-s03-b03";
  await positionAt(page, beat, 0.52);
  await expect
    .poll(async () => (await readLocalPosition(page))?.beatId)
    .toBe(beat);
  const library = page.getByRole("link", { name: "내 서재", exact: true });
  await library.click();
  await expect(page).toHaveURL(/\/library$/);
  await expect
    .poll(async () => {
      const response = await page.request.get("/api/v1/me");
      return response.ok() ? (await response.json()).progress[0]?.beatId : null;
    })
    .toBe(beat);
  const [saved] = await progressFor(page);
  expect(saved.fraction).toBeCloseTo(0.52, 1);
  const retained = await readLocalPosition(page);
  expect(retained.beatId).toBe(beat);
  expect(retained.fraction).toBeCloseTo(saved.fraction, 1);

  const continueReading = page.getByRole("link", {
    name: "이어 읽기",
    exact: true,
  });
  await continueReading.click();
  await confirmResume(page);
  const reader = page.locator(".fs-reader");
  await expect(reader).toHaveAttribute("data-active-beat", beat);
  const paragraph = page.locator("#" + beat);
  const skip = page.getByRole("link", { name: "본문 바로가기", exact: true });
  await skip.focus();
  const previousScroll = await page.evaluate(() => scrollY);
  await page.keyboard.press("Enter");
  await expect(paragraph).toBeFocused();
  expect(
    Math.abs((await page.evaluate(() => scrollY)) - previousScroll),
  ).toBeLessThan(2);
  await expect(reader).toHaveAttribute("data-active-beat", beat);
  await expect(
    page.getByText("이 문장 위치를 찾지 못해 첫 장면을 표시해요."),
  ).toHaveCount(0);

  await page.keyboard.press("Tab");
  await expect(
    paragraph.locator("..").getByRole("button", { name: "이 문장 저장" }),
  ).toBeFocused();
  await expect(reader).toHaveAttribute("data-active-beat", beat);
  await library.click();
  await continueReading.click();
  await confirmResume(page);
  await expect(reader).toHaveAttribute("data-active-beat", beat);
  const [after] = await progressFor(page);
  expect(after.fraction).toBeCloseTo(saved.fraction, 1);
  expect(after.furthestOrdinal).toBe(saved.furthestOrdinal);
});
