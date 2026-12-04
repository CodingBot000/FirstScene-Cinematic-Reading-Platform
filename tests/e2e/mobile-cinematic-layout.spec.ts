import { expect, test } from "@playwright/test";

const responsiveWidths = [320, 360, 390, 430, 768, 900, 1023];

test("narrow-screen home centers the brand and pairs story artwork with working links", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of responsiveWidths) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");

    const root = page.locator(".cinematic-prologue");
    await expect(root).toHaveAttribute("data-scroll-mode", "static");
    const scenes = root.locator(".cinematic-scene");
    await expect(scenes).toHaveCount(3);
    await expect(page.locator(".pin-spacer")).toHaveCount(0);

    const layout = await scenes.evaluateAll((elements) =>
      elements.map((element) => {
        const copy = element.querySelector(".cinematic-beat")!;
        const artwork = element.querySelector(".cinematic-visual")!;
        const text = copy.getBoundingClientRect();
        const image = artwork.getBoundingClientRect();
        return {
          sceneId: element.getAttribute("data-cinematic-scene"),
          imageCount: artwork.querySelectorAll("img").length,
          links: Array.from(copy.querySelectorAll<HTMLAnchorElement>("a")).map(
            (link) => link.getAttribute("href"),
          ),
          text: {
            top: text.top,
            bottom: text.bottom,
            left: text.left,
            right: text.right,
          },
          image: {
            top: image.top,
            bottom: image.bottom,
            left: image.left,
            right: image.right,
          },
        };
      }),
    );
    expect(layout.map((scene) => scene.links)).toEqual([
      ["/discover"],
      ["/read/tide-station"],
      ["/discover"],
    ]);
    expect(layout[0]?.imageCount).toBe(0);
    await expect(
      scenes.first().getByText("FirstScene.", { exact: true }),
    ).toBeVisible();
    await expect(
      scenes.first().getByText("한 통의 편지에서 시작된 밤."),
    ).toHaveCount(0);

    for (const scene of layout.slice(1)) {
      expect(scene.imageCount).toBeGreaterThan(0);
      if (width <= 359) {
        // Tiny phone: cover above copy, without compressing Korean headings.
        expect(scene.image.bottom).toBeLessThanOrEqual(scene.text.top + 1);
      } else {
        // Other mobile widths: related cover and copy side by side.
        expect(scene.image.top).toBeLessThan(scene.text.bottom);
        expect(scene.image.bottom).toBeGreaterThan(scene.text.top);
        expect(
          scene.text.right <= scene.image.left + 1 ||
            scene.image.right <= scene.text.left + 1,
        ).toBe(true);
        if (scene.sceneId === "1") {
          expect(scene.image.right).toBeLessThanOrEqual(scene.text.left + 1);
        }
      }
    }

    const browser = await page.evaluate(() => ({
      viewport: innerWidth,
      scroll: document.documentElement.scrollWidth,
      settings: document
        .querySelector<HTMLElement>(".site-header nav a[href='/settings']")!
        .getBoundingClientRect().right,
    }));
    expect(browser.scroll).toBeLessThanOrEqual(browser.viewport + 1);
    expect(browser.settings).toBeLessThanOrEqual(browser.viewport + 1);

    if (width === 320 || width === 390) {
      await page.screenshot({
        path: `evidence/ui/mobile-cinematic-scenes-${width}.png`,
        fullPage: false,
      });
    }
  }
});

test("featured preview card copy stays visible during scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  const first = page.locator(".preview-featured-card").first();
  const last = page.locator(".preview-featured-card").last();

  for (const tile of [first, last]) {
    await expect
      .poll(() => tile.evaluate((element) => getComputedStyle(element).opacity))
      .toBe("1");
    await tile.scrollIntoViewIfNeeded();
    await expect
      .poll(() => tile.evaluate((element) => getComputedStyle(element).opacity))
      .toBe("1");
  }
});

test("switching from desktop pin to mobile removes stale scroll styles", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const root = page.locator(".cinematic-prologue");
  await expect(root).toHaveAttribute("data-scroll-mode", "pinned", {
    timeout: 12000,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(root).toHaveAttribute("data-scroll-mode", "static");
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await expect(root.locator(".cinematic-scene")).toHaveCount(3);
  for (const scene of await root.locator(".cinematic-scene").all()) {
    await expect(scene).toBeVisible();
    await expect(scene.locator(".cinematic-visual")).toBeVisible();
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("mobile stories retain semantic pairing and destinations", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const scenes = page.locator(".cinematic-scene");
    await expect(scenes).toHaveCount(3);
    await expect(scenes.nth(0).locator("h1")).toContainText("장면에 머물다");
    await expect(scenes.nth(1).locator("h2")).toContainText("도착하는 이야기");
    await expect(scenes.nth(2).locator("h2")).toContainText("서른네 개의 세계");
    await expect(
      scenes.nth(2).getByText("공개 예정 컬렉션", { exact: true }),
    ).toBeVisible();
    const excerpt = scenes.nth(2).locator(".cinematic-excerpt");
    await expect(excerpt).toBeVisible();
    await expect(excerpt).toContainText(
      "오리지널과 고전은 지금 읽을 수 있어요.",
    );
    await expect(
      scenes.nth(2).getByRole("link", { name: "전체 컬렉션 탐색" }),
    ).toHaveAttribute("href", "/discover");
    await expect(
      scenes.nth(1).getByRole("link", { name: "수심 없는 역 읽기" }),
    ).toHaveAttribute("href", "/read/tide-station");
  });
});
