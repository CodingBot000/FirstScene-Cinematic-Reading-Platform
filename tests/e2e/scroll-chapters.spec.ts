import { expect, test, type Locator } from "@playwright/test";

async function expectShelfBelowNavigation(shelf: Locator) {
  await expect
    .poll(() =>
      shelf.evaluate((element) => {
        const header = document.querySelector(".site-header")!;
        const tabs = document.querySelector(".preview-jump-nav")!;
        const headerBottom = header.getBoundingClientRect().bottom;
        const tabsRect = tabs.getBoundingClientRect();
        const shelfTop = element.getBoundingClientRect().top;
        const shelfMargin = parseFloat(
          getComputedStyle(element).scrollMarginTop,
        );
        return {
          tabsBelowHeader: Math.abs(tabsRect.top - headerBottom) < 2,
          shelfBelowTabs: shelfTop >= tabsRect.bottom,
          shelfAtAnchor: Math.abs(shelfTop - headerBottom - shelfMargin) < 2,
        };
      }),
    )
    .toEqual({
      tabsBelowHeader: true,
      shelfBelowTabs: true,
      shelfAtAnchor: true,
    });
}

test("desktop scroll scrubs three scenes and reaches the story collection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  const prologue = page.locator(".cinematic-prologue");
  await expect(prologue).toHaveAttribute("data-scroll-mode", "pinned", {
    timeout: 12000,
  });
  await expect(prologue).toHaveAttribute("data-scene", "0");
  await expect(
    prologue.getByRole("link", { name: /연출 건너뛰기/, includeHidden: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "본문 바로가기" }),
  ).toHaveAttribute("href", "#main");

  await page.evaluate(() => {
    const root = document.querySelector(".cinematic-prologue")!;
    window.scrollTo(
      0,
      root.getBoundingClientRect().top + scrollY + innerHeight * 0.9,
    );
  });
  await expect(prologue).toHaveAttribute("data-scene", "1");
  const pinnedTop = await prologue.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  const header = await page.getByRole("banner").boundingBox();
  expect(header?.y).toBe(0);
  expect(Math.abs(pinnedTop - header!.height)).toBeLessThan(2);

  await page.evaluate(() => {
    const spacer = document.querySelector(
      ".cinematic-prologue",
    )!.parentElement!;
    window.scrollTo(
      0,
      spacer.getBoundingClientRect().top + scrollY + innerHeight * 1.4,
    );
  });
  await expect(prologue).toHaveAttribute("data-scene", "2");

  const collection = page.getByRole("heading", {
    name: "지금 읽을 수 있는 두 편",
  });
  const collectionTop = await collection.evaluate(
    (heading) => heading.getBoundingClientRect().top + scrollY,
  );
  expect(collectionTop).toBeLessThan(2.75 * 900);
  await collection.scrollIntoViewIfNeeded();
  await expect(collection).toBeInViewport();

  await expect(
    page.getByText("FIRSTSCENE ARCHIVE", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText("THE NEXT SCENE IS YOURS", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText("이야기는 아직 끝나지 않았습니다.", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", {
      name: "지금 읽을 수 있는 작품으로 돌아가기",
      exact: true,
      includeHidden: true,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", {
      name: "연출은 선택할 수 있어요.",
      exact: true,
    }),
  ).toHaveCount(0);

  const previews = page.getByRole("region", { name: /아직 열리지 않은/ });
  for (const copy of [
    "EXPLORE WHAT IS NEXT",
    "SCROLL TO DISCOVER",
    /첫 장면을 기다리는 이야기들/,
    /^CHAPTER \d+ \/ \d+$/,
    /^\d+ STORIES · COMING SOON$/,
  ]) {
    await expect(previews.getByText(copy, { exact: true })).toHaveCount(0);
  }
  await expect(previews.getByRole("navigation").getByRole("link")).toHaveCount(
    5,
  );
});

test("editorial text stays revealed after the first pass and can reveal again after reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  const interlude = page.getByRole("region", { name: "컬렉션 소개" });
  const lines = interlude.locator(".editorial-line");
  await expect(lines).toHaveCount(2);
  const clipPaths = () =>
    lines.evaluateAll((elements) =>
      elements.map((line) => getComputedStyle(line).clipPath),
    );
  const fullyRevealed = async () =>
    (await clipPaths()).every(
      (clip) => clip === "none" || /^inset\((?:0(?:px|%)?\s*)+\)$/.test(clip),
    );
  const partlyRevealed = () =>
    lines.first().evaluate((line) => {
      const clip = getComputedStyle(line).clipPath;
      const masked = Number(clip.match(/^inset\(\S+ ([\d.]+)%/)?.[1]);
      return masked > 0 && masked < 100;
    });
  const scrollToProgress = (progress: number) =>
    interlude.evaluate((element, value) => {
      const bounds = element.getBoundingClientRect();
      const start = scrollY + bounds.top - innerHeight * 0.88;
      const distance = bounds.height + innerHeight * 0.5;
      window.scrollTo({ top: start + distance * value, behavior: "instant" });
    }, progress);

  await expect(interlude).toHaveAttribute("data-editorial-motion", "scrub");
  await scrollToProgress(0.45);
  await expect.poll(partlyRevealed).toBe(true);
  await scrollToProgress(1.05);
  await expect.poll(fullyRevealed).toBe(true);

  await scrollToProgress(0.45);
  await expect(interlude).toHaveAttribute("data-editorial-motion", "static");
  await expect.poll(fullyRevealed).toBe(true);
  await scrollToProgress(1.05);
  await expect(interlude).toHaveAttribute("data-editorial-motion", "static");
  await expect.poll(fullyRevealed).toBe(true);

  await page.reload();
  await expect(interlude).toHaveAttribute("data-editorial-motion", "scrub");
  await scrollToProgress(0.45);
  await expect.poll(partlyRevealed).toBe(true);
  await scrollToProgress(1.05);
  await expect(interlude).toHaveAttribute("data-editorial-motion", "static");
  await expect.poll(fullyRevealed).toBe(true);
});

test("reduced motion keeps all text visible and releases pinned layout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const prologue = page.locator(".cinematic-prologue");
  await expect(prologue).toHaveAttribute("data-scroll-mode", "static");
  await expect(page.locator("[data-cinematic-beat]")).toHaveCount(3);
  for (const beat of await page.locator("[data-cinematic-beat]").all()) {
    await expect(beat).toBeVisible();
  }

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(prologue).toHaveAttribute("data-scroll-mode", "pinned", {
    timeout: 12000,
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(prologue).toHaveAttribute("data-scroll-mode", "static");
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await expect(page.locator("[data-cinematic-beat='2']")).toBeVisible();
});

test("mobile is a native scroll page with usable chapter links and preview dialog", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".cinematic-prologue")).toHaveAttribute(
    "data-scroll-mode",
    "static",
  );
  await expect(page.locator(".cinematic-prologue h1")).toBeVisible();
  await expect(page.locator(".cinematic-prologue h2")).toHaveCount(2);
  await page.evaluate(() => {
    const scrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (options) {
      if (this.id === "preview-city" && typeof options === "object") {
        this.setAttribute(
          "data-testid-scroll-behavior",
          options.behavior ?? "",
        );
      }
      return scrollIntoView.call(this, options);
    };
  });
  await expect(page.locator(".preview-collection")).toHaveClass(
    /preview-motion-ready/,
  );
  const cityLink = page.getByRole("link", {
    name: "도시의 다른 얼굴",
    exact: true,
  });
  await cityLink.click();
  await expect(page).toHaveURL(/#preview-city$/);
  const city = page.locator("#preview-city");
  await expect(city).toHaveAttribute("data-testid-scroll-behavior", "smooth");
  await expect(city).toBeFocused();
  await expect(cityLink).toHaveAttribute("aria-current", "location");
  await expectShelfBelowNavigation(city);
  await city
    .getByRole("button", {
      name: /지하철이 지나지 않는 역, 공개 준비 중 안내 열기/,
    })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("공개 준비 중");
  await expect(
    dialog.getByRole("link", { name: "읽을 수 있는 작품 둘러보기" }),
  ).toHaveAttribute("href", "/discover?status=ready");
  const layout = await dialog.evaluate((element) => {
    const modal = element.getBoundingClientRect();
    const link = element.querySelector("a")!.getBoundingClientRect();
    const close = element.querySelector("button")!.getBoundingClientRect();
    return {
      gap: close.top - link.bottom,
      leftGutter: link.left - modal.left,
      rightGutter: modal.right - close.right,
      bottomGutter: modal.bottom - close.bottom,
    };
  });
  expect(layout.gap).toBeGreaterThanOrEqual(16);
  expect(layout.rightGutter).toBeCloseTo(layout.leftGutter, 0);
  expect(layout.bottomGutter).toBeCloseTo(layout.leftGutter, 0);
  await dialog.getByRole("button", { name: "닫기" }).click();
  await expect(dialog).toHaveCount(0);

  const lastChapterLink = page.getByRole("link", {
    name: "잠들지 않는 장면",
    exact: true,
  });
  await lastChapterLink.click();
  await expect(page).toHaveURL(/#preview-after-dark$/);
  await expect(lastChapterLink).toHaveAttribute("aria-current", "location");
  await expect(
    page.getByRole("heading", { name: "잠들지 않는 장면", exact: true }),
  ).toBeInViewport();

  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await expect(page.getByRole("contentinfo")).toBeInViewport();
  await expect(page.locator(".preview-collection")).toHaveCSS(
    "--preview-scroll-progress",
    "1",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("prologue remains readable and the first story is reachable", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator(".cinematic-prologue")).toHaveAttribute(
      "data-scroll-mode",
      "static",
    );
    await expect(page.locator("[data-cinematic-beat]")).toHaveCount(3);
    await expect(
      page.getByRole("link", { name: "빛을 접어 보내는 우체국 읽기" }),
    ).toHaveAttribute("href", "/read/post-office");
    await expect(
      page.getByRole("heading", { name: /서른네 개의 세계/ }),
    ).toBeVisible();
    await page.getByRole("link", { name: "도시의 다른 얼굴" }).click();
    await expect(page).toHaveURL(/#preview-city$/);
    await expectShelfBelowNavigation(page.locator("#preview-city"));
  });
});
