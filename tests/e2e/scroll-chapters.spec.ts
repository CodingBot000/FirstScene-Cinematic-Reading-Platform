import { expect, test, type Locator } from "@playwright/test";

async function expectHeadingBelowHeader(heading: Locator) {
  await expect(heading).toBeInViewport({ ratio: 1 });
  await expect
    .poll(() =>
      heading.evaluate((element) => {
        const header = document.querySelector(".site-header")!;
        const title = element.getBoundingClientRect();
        return (
          title.top >= header.getBoundingClientRect().bottom &&
          title.bottom <= innerHeight &&
          element.contains(
            document.elementFromPoint(
              title.left + title.width / 2,
              title.top + title.height / 2,
            ),
          )
        );
      }),
    )
    .toBe(true);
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

  const previews = page.getByRole("region", {
    name: "공개 예정작",
    exact: true,
  });
  for (const copy of [
    "EXPLORE WHAT IS NEXT",
    "SCROLL TO DISCOVER",
    /첫 장면을 기다리는 이야기들/,
    /^CHAPTER \d+ \/ \d+$/,
    /^\d+ STORIES · COMING SOON$/,
  ]) {
    await expect(previews.getByText(copy, { exact: true })).toHaveCount(0);
  }
  await expect(previews.getByRole("article")).toHaveCount(5);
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

const featured = [
  ["time", "새벽 0시의 복원실"],
  ["city", "지하철이 지나지 않는 역"],
  ["heart", "여름이 끝난 자리"],
  ["fantasy", "종이로 접은 왕국"],
  ["after-dark", "불이 꺼지지 않는 방"],
] as const;

test("390px home presents one upcoming story per genre and opens all 34", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".cinematic-prologue")).toHaveAttribute(
    "data-scroll-mode",
    "static",
  );
  const section = page.getByRole("region", {
    name: "공개 예정작",
    exact: true,
  });
  await expect(section.getByRole("article")).toHaveCount(5);
  await expect(section.getByRole("heading", { level: 3 })).toHaveText(
    featured.map(([, title]) => title),
  );
  const all = section.getByRole("link", {
    name: "공개 예정작 34편 모두 보기",
    exact: true,
  });
  await expect(all).toHaveAttribute("href", "/discover?status=coming");
  await page.getByRole("link", { name: "새로운 장면을 만나러 가기" }).click();
  await expect(page).toHaveURL(/#coming-soon$/);
  const upcomingHeading = section.getByRole("heading", { level: 2 });
  await expectHeadingBelowHeader(upcomingHeading);
  await expect(upcomingHeading).toBeFocused();
  await all.click();
  await expect(page).toHaveURL(/\/discover\?status=coming$/);
  await expect(page.locator(".discovery-preview-card")).toHaveCount(34);
});

test("390px legacy genre links reveal every featured title and begin keyboard navigation at its card", async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [id, title] of featured) {
    await page.goto("/#preview-" + id);
    const heading = page.locator("#preview-" + id);
    await expect(heading).toHaveText(title);
    await expectHeadingBelowHeader(heading);
    await expect(heading).toBeFocused();
  }

  await page.goto("/#preview-city");
  const city = page.getByRole("heading", {
    name: "지하철이 지나지 않는 역",
    exact: true,
  });
  await expectHeadingBelowHeader(city);
  await expect(city).toBeFocused();
  const cityGenre = page.getByRole("link", {
    name: "미스터리 · 도시 예정작 보기",
    exact: true,
  });
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  await expect(cityGenre).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/discover\?status=coming&genre=city$/);
  await expect(page.locator(".discovery-preview-card")).toHaveCount(7);

  const card = page.getByRole("button", {
    name: /지하철이 지나지 않는 역, 공개 준비 중 안내 열기/,
  });
  await card.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(card).toBeFocused();

  await page.goBack();
  await expect(page).toHaveURL(/#preview-city$/);
  await expectHeadingBelowHeader(city);
  await page.goForward();
  await expect(page).toHaveURL(/\/discover\?status=coming&genre=city$/);
  await expect(page.locator(".discovery-preview-card")).toHaveCount(7);
});

test("desktop legacy genre entry keeps its visible title and native focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#preview-city");
  await expect(page.locator(".cinematic-prologue")).toHaveAttribute(
    "data-scroll-mode",
    "static",
  );
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  const city = page.locator("#preview-city");
  await expectHeadingBelowHeader(city);
  await expect(city).toBeFocused();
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
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/#preview-city");
    await expect(page).toHaveURL(/#preview-city$/);
    const city = page.locator("#preview-city");
    await expectHeadingBelowHeader(city);
    await expect(city).toBeFocused();
    await page
      .getByRole("link", { name: "공개 예정작 34편 모두 보기" })
      .click();
    await expect(page).toHaveURL(/\/discover\?status=coming$/);
    await expect(page.locator(".discovery-preview-card")).toHaveCount(34);
  });
});
