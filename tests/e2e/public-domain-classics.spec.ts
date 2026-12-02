import { expect, test } from "@playwright/test";
import { LOCAL_CACHE_KEY } from "../../apps/web/lib/reading-cache";
import { startReadingSession, waitForSettingsSaved } from "./reader-fixtures";

test("a classic is a full-length SSR document with author and source attribution", async ({
  page,
}) => {
  const response = await page.goto("/read/classic-lucky-day");
  expect(response?.status()).toBe(200);
  await expect(page.locator(".reader-page .fs-reading-toolbar")).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: "운수 좋은 날" }),
  ).toBeVisible();
  await expect(
    page.locator('[data-classic-text="classic-lucky-day"]'),
  ).toContainText("김첨지");
  await expect(
    page.locator('[data-classic-text="classic-lucky-day"]'),
  ).toContainText("설렁탕");
  await expect(
    page.getByRole("link", { name: "한국저작권위원회 공유마당" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "IMHOGYUN/TM_PROJECT" }),
  ).toBeVisible();
  expect(
    (await page.locator("[data-classic-text]").innerText()).length,
  ).toBeGreaterThan(4000);
});

test("collapsed classics render real prose and individual dialogue paragraphs", async ({
  page,
}) => {
  for (const id of [
    "classic-lucky-day",
    "classic-camellias",
    "classic-manmubang",
    "classic-readymade-life",
  ]) {
    const response = await page.goto("/classics/" + id);
    expect(response?.status()).toBe(200);
    const paragraphs = page.locator("[data-classic-text] > p");
    expect(await paragraphs.count()).toBeGreaterThan(40);
    expect(
      await page.locator('p[data-paragraph-kind="dialogue"]').count(),
    ).toBeGreaterThan(20);
    const longest = await paragraphs.evaluateAll((blocks) =>
      Math.max(...blocks.map((block) => block.textContent?.length ?? 0)),
    );
    expect(longest).toBeLessThan(400);
  }

  await page.goto("/classics/classic-camellias");
  const dialogue = page.locator(
    '[data-classic-text] > p[data-paragraph-kind="dialogue"]',
  );
  await expect(
    dialogue.filter({ hasText: "그럼 혼자 하지 떼루 하디?" }),
  ).toHaveCount(1);
  await expect(dialogue.filter({ hasText: "너 일하기 좋니?" })).toHaveCount(1);
  await expect(
    dialogue.filter({
      hasText: /그럼 혼자 하지 떼루 하디\?[\s\S]*너 일하기 좋니\?/u,
    }),
  ).toHaveCount(0);
});

test("the classic reader works without JavaScript and fits mobile screens", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  const response = await page.goto(baseURL + "/classics/classic-camellias");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(/\/read\/classic-camellias$/);
  await expect(
    page.locator('[data-classic-text="classic-camellias"]'),
  ).toContainText("점순");
  expect(await page.locator("[data-classic-text] > p").count()).toBeGreaterThan(
    40,
  );
  expect(
    await page.locator('p[data-paragraph-kind="dialogue"]').count(),
  ).toBeGreaterThan(20);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
  await page.getByRole("link", { name: "홈", exact: true }).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe("/");
  await context.close();
});

test("an unknown classic returns 404", async ({ page }) => {
  const response = await page.goto("/classics/does-not-exist");
  expect(response?.status()).toBe(404);
});

test("a classic card opens the shared story detail and reading screen", async ({
  page,
}) => {
  await page.goto("/discover?status=ready");
  await page.getByRole("link", { name: "동백꽃, 김유정 작품 소개" }).click();
  await expect(page).toHaveURL(/\/stories\/classic-camellias$/);
  const detail = page.locator(".story-detail");
  await expect(detail.getByRole("heading", { name: "동백꽃" })).toBeVisible();
  await expect(detail.getByText("고전 · 김유정")).toBeVisible();
  const cover = detail.getByRole("img", { name: "동백꽃 표지" });
  await expect(cover).toBeVisible();
  await expect
    .poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await detail.getByRole("link", { name: "처음부터 읽기" }).click();
  await expect(page).toHaveURL(/\/read\/classic-camellias$/);
  await expect(page.locator(".fs-reader-plain .fs-reader-main")).toBeVisible();
  await page.getByRole("button", { name: "설정", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "읽기 설정" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("radio", { name: "24px", exact: true }).check();
  await expect(page.locator("[data-classic-text] > p").first()).toHaveCSS(
    "font-size",
    "24px",
  );
  await dialog.getByRole("radio", { name: "밝게", exact: true }).check();
  await expect(page.locator(".reader-page")).toHaveAttribute(
    "data-theme",
    "light",
  );
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "설정", exact: true }),
  ).toBeFocused();
});

test("classics explain their restart point and do not create reading records", async ({
  page,
}) => {
  await startReadingSession(page);
  const recordRequests: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (/^\/api\/v1\/(progress|bookmarks)\//.test(path)) {
      recordRequests.push(path);
    }
  });
  await page.goto("/stories/classic-lucky-day");
  await expect(
    page.getByText("고전은 다시 열면 첫 문단부터 시작해요.", { exact: true }),
  ).toBeVisible();
  const open = page.getByRole("link", { name: "처음부터 읽기", exact: true });
  await open.click();
  await expect(page.locator(".reader-page")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
  await page.evaluate(() =>
    window.scrollTo({ top: 1600, behavior: "instant" }),
  );
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1000);
  await page.getByRole("link", { name: "내 서재", exact: true }).click();
  await expect(page).toHaveURL(/\/library$/);
  await page.goto("/stories/classic-lucky-day");
  await open.click();
  await expect(
    page.locator("[data-classic-text] > p").first(),
  ).toBeInViewport();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  const cache = await page.evaluate((key) => {
    return JSON.parse(localStorage.getItem(key) ?? "{}");
  }, LOCAL_CACHE_KEY);
  expect(cache.anchors?.["classic-lucky-day"]).toBeUndefined();

  await page.goto("/library");
  await expect(
    page.getByText(
      "오리지널 작품의 읽기 위치와 저장한 작품·문장이 여기에 모여요.",
      { exact: true },
    ),
  ).toBeVisible();
  const me = await page.request.get("/api/v1/me");
  expect(me.status()).toBe(200);
  expect(await me.json()).toMatchObject({ progress: [], bookmarks: [] });
  expect(recordRequests).toEqual([]);
});

test("classic navigation hydrates existing preferences and releases the shared sync subscription", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const OriginalChannel = window.BroadcastChannel;
    const syncChannels = new Set<BroadcastChannel>();
    Object.assign(window, {
      activeReadingSyncChannels: () => syncChannels.size,
    });
    window.BroadcastChannel = class extends OriginalChannel {
      constructor(name: string) {
        super(name);
        if (name === "firstscene:changes:v1") syncChannels.add(this);
      }
      close() {
        syncChannels.delete(this);
        super.close();
      }
    };
  });
  await page.goto("/settings");
  await page.getByRole("radio", { name: "24px", exact: true }).check();
  await waitForSettingsSaved(page, 24);
  await page.evaluate(() => {
    localStorage.removeItem("firstscene:cache:v1");
    localStorage.removeItem("firstscene:sync:v1");
    localStorage.removeItem("firstscene:preference-intent:v1");
    localStorage.removeItem("firstscene:preference-binding:v1");
  });
  const methods: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (["/api/v1/me", "/api/v1/session", "/api/v1/preferences"].includes(path))
      methods.push(request.method());
  });
  const active = () =>
    page.evaluate(() =>
      (
        window as Window & { activeReadingSyncChannels: () => number }
      ).activeReadingSyncChannels(),
    );
  await page.goto("/stories/classic-camellias");
  await expect.poll(active).toBe(1);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("firstscene:cache:v1") ?? "{}")
            .preferences?.fontSize,
      ),
    )
    .toBe(24);
  await page.getByRole("link", { name: "탐색", exact: true }).click();
  await expect(page).toHaveURL(/\/discover$/);
  await expect.poll(active).toBe(0);
  await page.getByRole("link", { name: "동백꽃, 김유정 작품 소개" }).click();
  await expect(page).toHaveURL(/\/stories\/classic-camellias$/);
  await expect.poll(active).toBe(1);
  await page.getByRole("link", { name: "처음부터 읽기" }).click();
  await expect(page.locator("[data-classic-text] > p").first()).toHaveCSS(
    "font-size",
    "24px",
  );
  await expect.poll(active).toBe(1);
  expect(methods.length).toBeGreaterThan(0);
  expect([...new Set(methods)]).toEqual(["GET"]);
});
