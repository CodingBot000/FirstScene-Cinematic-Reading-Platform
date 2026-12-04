import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`the two WebGL shelves settle with original cover strips at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    if (viewport.width === 1440) {
      await expect(page.locator(".cinematic-prologue")).toHaveAttribute(
        "data-scroll-mode",
        "pinned",
      );
    }
    for (const canvas of await page.locator(".home-bookshelf canvas").all()) {
      await expect(canvas).toHaveAttribute("data-renderer", "static");
    }
    for (const [section, count] of [
      ["classics", 4],
      ["upcoming", 5],
    ] as const) {
      const shelf = page.locator(`[data-bookshelf="${section}"]`);
      const canvas = shelf.locator("canvas");
      await expect(shelf.locator("img")).toHaveCount(count);
      await shelf.scrollIntoViewIfNeeded();
      await expect(canvas).toHaveAttribute("data-renderer", "settled");
      await expect(canvas).toBeVisible();
      await expect(shelf.locator(".home-bookshelf-still")).toHaveCSS(
        "opacity",
        "0",
      );
      expect(
        await canvas.evaluate((el: HTMLCanvasElement) => el.width),
      ).toBeGreaterThan(300);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(viewport.width);
    const genre = page.getByRole("link", { name: "SF · 시간 예정작 보기" });
    await genre.focus();
    await expect(
      page.locator('[data-bookshelf="upcoming"] .home-bookshelf-still'),
    ).toHaveCSS("opacity", "1");
    await genre.press("Enter");
    await expect(page).toHaveURL(/\/discover\?status=coming&genre=time$/);
  });
}

test("reduced motion and WebGL context loss keep the navigable shelf cards", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#classic-home-heading");

  const shelf = page.locator('[data-bookshelf="classics"]');
  const canvas = shelf.locator("canvas");
  await expect(canvas).toHaveAttribute("data-renderer", "static");
  await expect(shelf.locator("img").first()).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(canvas).toHaveAttribute("data-renderer", "settled");
  const nextShelfOffset = () =>
    page
      .locator('[data-bookshelf="upcoming"]')
      .evaluate((el) => Math.round(el.getBoundingClientRect().top + scrollY));
  const settledOffset = await nextShelfOffset();
  await canvas.dispatchEvent("webglcontextlost");
  await expect(canvas).toHaveAttribute("data-renderer", "fallback");
  await expect(shelf.locator("img").first()).toBeVisible();
  expect(await nextShelfOffset()).toBe(settledOffset);

  await page
    .getByRole("link", { name: /운수 좋은 날, 현진건 작품 소개/ })
    .click();
  await expect(page).toHaveURL(/\/stories\/classic-lucky-day$/);
});

test("without WebGL2 the upcoming anchor and all-books destination still work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === "webgl2") return null;
      return Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.goto("/#preview-city");
  const shelf = page.locator('[data-bookshelf="upcoming"]');
  await expect(shelf.locator("canvas")).toHaveAttribute(
    "data-renderer",
    "fallback",
  );
  await expect(
    page.getByRole("heading", { name: "지하철이 지나지 않는 역" }),
  ).toBeInViewport();
  await page.getByRole("link", { name: "공개 예정작 34편 모두 보기" }).click();
  await expect(page).toHaveURL(/\/discover\?status=coming$/);
});

test("hover brings the hit book forward and click opens its existing introduction", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#classic-home-heading");
  const canvas = page.locator('[data-bookshelf="classics"] canvas');
  await expect(canvas).toHaveAttribute("data-renderer", "settled");
  const bounds = await canvas.boundingBox();
  expect(bounds).toBeTruthy();
  const x = bounds!.x + bounds!.width * 0.17;
  const y = bounds!.y + bounds!.height * 0.54;
  await page.mouse.move(x, y);
  await expect(canvas).toHaveAttribute("data-active-book", "0");
  await page.mouse.move(bounds!.x - 4, y);
  await expect(canvas).not.toHaveAttribute("data-active-book");
  await page.mouse.move(x, y);
  await expect(canvas).toHaveAttribute("data-active-book", "0");
  await expect(canvas).not.toHaveAttribute("data-book-opening");
  await page.mouse.click(x, y);
  await expect(canvas).toHaveAttribute("data-book-opening", "");
  await expect(canvas).toHaveAttribute("data-book-spreading", "");
  await expect(canvas).toHaveAttribute("data-book-riffling", "");
  await expect(page).toHaveURL(/\/#classic-home-heading$/);
  await expect(page).toHaveURL(/\/stories\/classic-lucky-day$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/#classic-home-heading$/);
  await expect(page.locator(".home-bookshelf-list")).toHaveCount(0);
  await expect(canvas).toHaveAttribute("data-renderer", "settled");
});

test.describe("touch shelf selection", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("a single tap animates the upcoming book and opens its genre", async ({
    page,
  }) => {
    await page.goto("/#coming-soon");
    const canvas = page.locator('[data-bookshelf="upcoming"] canvas');
    await expect(canvas).toHaveAttribute("data-renderer", "settled");
    const bounds = await canvas.boundingBox();
    expect(bounds).toBeTruthy();
    await page.touchscreen.tap(
      bounds!.x + bounds!.width * 0.13,
      bounds!.y + bounds!.height * 0.54,
    );
    await expect(canvas).toHaveAttribute("data-book-opening", "");
    await expect(canvas).toHaveAttribute("data-active-book", "0");
    await expect(canvas).toHaveAttribute("data-book-spreading", "");
    await expect(canvas).toHaveAttribute("data-book-riffling", "");
    await expect(page).toHaveURL(/\/#coming-soon$/);
    await expect(page).toHaveURL(/\/discover\?status=coming&genre=time$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/#coming-soon$/);
    await expect(page.locator(".home-bookshelf-list")).toHaveCount(0);
    await expect(canvas).toHaveAttribute("data-renderer", "settled");
  });
});
