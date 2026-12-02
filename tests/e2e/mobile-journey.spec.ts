import { expect, test } from "@playwright/test";

const widths = [320, 390, 430] as const;
const publicPages = [
  "/",
  "/discover",
  "/stories/post-office",
  "/stories/classic-camellias",
  "/read/post-office",
  "/read/classic-camellias",
  "/library",
  "/settings",
  "/about",
  "/design-system",
] as const;

for (const width of widths) {
  test(`${width}px public mobile journey keeps navigation and content within the viewport`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const route of publicPages) {
      await page.goto(route);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

      const header = page.locator(".site-header");
      if (route.startsWith("/read/")) {
        await expect(header).toHaveCount(0);
        await expect(page.locator(".fs-reading-toolbar")).toBeVisible();
      } else {
        await expect(header).toHaveCSS("position", "sticky");
        await page.evaluate(() => window.scrollTo(0, 320));
        await expect
          .poll(() =>
            header.evaluate((element) => element.getBoundingClientRect().top),
          )
          .toBe(0);
      }

      const geometry = await page.evaluate(() => {
        const root = document.documentElement;
        const nav = document.querySelector<HTMLElement>(".site-header nav");
        const toolbar = document.querySelector<HTMLElement>(
          ".fs-reading-toolbar",
        );
        return {
          viewport: innerWidth,
          overflow: root.scrollWidth - root.clientWidth,
          navRight: nav?.getBoundingClientRect().right ?? null,
          toolbarRight: toolbar?.getBoundingClientRect().right ?? null,
        };
      });
      expect(geometry.overflow, route).toBeLessThanOrEqual(1);
      if (geometry.navRight !== null) {
        expect(geometry.navRight, route).toBeLessThanOrEqual(width + 1);
      }
      if (geometry.toolbarRight !== null) {
        expect(geometry.toolbarRight, route).toBeLessThanOrEqual(width + 1);
      }
    }
  });
}

test("390px touch journey: discover → introduction → reader → toolbar dialog", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, innerHeight));
  await expect(
    page.getByRole("navigation", { name: "주 메뉴" }),
  ).toBeInViewport();
  await page.getByRole("link", { name: "탐색", exact: true }).click();
  await expect(page).toHaveURL(/\/discover$/);

  await page.getByRole("radio", { name: /지금 읽기 22/ }).check();
  await expect(page.locator(".discovery-finished-card")).toHaveCount(2);
  await page
    .locator('.discovery-finished-card [data-story="post-office"]')
    .getByRole("link", { name: "이야기 만나기" })
    .click();
  await expect(page).toHaveURL(/\/stories\/post-office$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "빛을 접어 보내는 우체국",
  );
  await page.getByRole("link", { name: "첫 장면 읽기" }).click();
  await expect(page).toHaveURL(/\/read\/post-office/);
  await expect(page.locator(".fs-reader")).toBeVisible();
  const toolbar = page.locator(".fs-reading-toolbar");
  for (const [name, href] of [
    ["홈", "/"],
    ["탐색", "/discover"],
    ["내 서재", "/library"],
  ]) {
    const link = toolbar.getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveText("");
    await expect(link.locator("svg")).toBeVisible();
  }
  await expect(toolbar.getByRole("button", { name: "설정" })).toHaveText("");

  await page.getByRole("button", { name: "설정", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("읽기 모드");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "설정" })).toBeFocused();

  await page.getByRole("button", { name: "목차" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("여섯 장면");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("reader navigation icons open the landing, discovery and library pages", async ({
  page,
}) => {
  for (const [name, href] of [
    ["홈", "/"],
    ["탐색", "/discover"],
    ["내 서재", "/library"],
  ]) {
    await page.goto("/read/post-office");
    const link = page
      .locator(".fs-reading-toolbar")
      .getByRole("link", { name, exact: true });
    await link.focus();
    await expect(link).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => new URL(page.url()).pathname).toBe(href);
  }

  const menu = page.getByRole("navigation", { name: "주 메뉴" });
  for (const name of ["탐색", "내 서재", "설정"]) {
    await expect(menu.getByRole("link", { name, exact: true })).toHaveText("");
    await expect(
      menu.getByRole("link", { name, exact: true }).locator("svg"),
    ).toBeVisible();
  }
  await menu.getByRole("link", { name: "설정" }).click();
  await expect(page).toHaveURL(/\/settings$/);
});

test("mobile discover keeps availability selected until the reader changes it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/discover");
  await page.getByRole("radio", { name: /지금 읽기 22/ }).check();
  await expect(page.getByRole("group", { name: "예정작 장르" })).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("22편의 이야기");
  await expect(page.locator(".discovery-classic-card")).toHaveCount(20);
  await page.getByRole("radio", { name: /공개 예정 34/ }).check();
  await page.getByRole("radio", { name: "미스터리 · 도시" }).check();
  await expect(page.getByRole("radio", { name: /공개 예정 34/ })).toBeChecked();
  await expect(page.locator(".discovery-preview-card")).toHaveCount(7);
  await expect(page).toHaveURL(/status=coming&genre=city$/);

  await page.getByRole("radio", { name: /지금 읽기 22/ }).check();
  await expect(page.getByRole("group", { name: "예정작 장르" })).toHaveCount(0);
  await expect(page.locator(".discovery-finished-card")).toHaveCount(2);
  await expect(page.locator(".discovery-preview-card")).toHaveCount(0);
  await expect(page).toHaveURL(/status=ready$/);
});

test("390px discover controls and reading options use their mobile heights", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/discover");
  const search = page.getByRole("searchbox");
  await expect(search).toHaveCSS("font-size", "12px");
  await expect(
    page.getByRole("button", { name: "검색", exact: true }),
  ).toHaveCSS("font-size", "12px");
  await page.getByRole("radio", { name: /공개 예정 34/ }).check();

  for (const selector of [
    ".discovery-form .search-row input",
    ".discovery-form .search-row button",
    ".discovery-filter-options label",
    ".discovery-reset",
  ]) {
    const heights = await page
      .locator(selector)
      .evaluateAll((elements) =>
        elements.map((element) => element.getBoundingClientRect().height),
      );
    expect(heights.length).toBeGreaterThan(0);
    for (const height of heights)
      expect(height, selector).toBeGreaterThanOrEqual(43.5);
  }

  await page.getByRole("link", { name: "설정", exact: true }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.locator(".settings-fieldset")).toBeEnabled();
  await expect(page.getByRole("radio", { name: "일반 읽기" })).toBeVisible();
  const controlHeights = await page
    .locator(".settings-fieldset .fs-radio")
    .evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().height),
    );
  expect(controlHeights).toHaveLength(11);
  for (const height of controlHeights) {
    expect(height).toBeGreaterThanOrEqual(38);
    expect(height).toBeLessThan(40);
  }
});

test("mobile button padding is 65 percent of desktop padding, rounded per side", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const controls = [
    ["/", [".cinematic-scene-action", ".skip-link"]],
    [
      "/discover",
      [
        '.search-row button[type="submit"]',
        ".discovery-filter-options span",
        ".discovery-reset",
      ],
    ],
    ["/design-system", [".button-examples .fs-button"]],
    [
      "/read/post-office",
      [
        ".fs-reading-toolbar button",
        ".fs-reading-toolbar a",
        ".fs-beat-bookmark",
      ],
    ],
    ["/settings", [".fs-toggle-group .fs-radio span"]],
  ] as const;

  for (const [route, selectors] of controls) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    if (route.startsWith("/read/")) {
      // Hydration replaces the server-rendered reader and its buttons.
      await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
        "data-reader-ready",
        "true",
      );
    }
    const measure = () =>
      Promise.all(
        selectors.map((selector) =>
          page
            .locator(selector)
            .first()
            .evaluate((element) => {
              const style = getComputedStyle(element);
              return [
                style.paddingTop,
                style.paddingRight,
                style.paddingBottom,
                style.paddingLeft,
              ].map((side) => Number.parseFloat(side));
            }),
        ),
      );
    const desktop = await measure();
    expect(
      desktop.flat().every(Number.isFinite),
      `${route} desktop padding`,
    ).toBe(true);
    const expected = desktop.map((padding) =>
      padding.map((side) => Math.round(side * 0.65)),
    );
    for (const width of [640, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect
        .poll(measure, { message: `${route} at ${width}px` })
        .toEqual(expected);
    }
  }
});

test("library on an untouched browser shows an actionable empty state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/library");
  await expect(
    page.getByText("이 브라우저에서 머문 문장과 이야기.", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText("아직 남긴 독서 기록이 없어요.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "이야기 만나기" }),
  ).toHaveAttribute("href", "/discover");
  await expect(page.locator(".library-section")).toHaveCount(3);
  await expect(page.locator(".library-section").first()).toBeHidden();
});

test("shared reading options center their labels at desktop and mobile widths", async ({
  page,
}) => {
  const measureOptions = () =>
    page.locator("fieldset:visible .fs-radio > span").evaluateAll((options) =>
      options.map((option) => {
        const box = option.getBoundingClientRect();
        const text = document.createRange();
        text.selectNodeContents(option);
        const label = text.getBoundingClientRect();
        return {
          height: box.height,
          verticalOffset: (label.top + label.bottom - box.top - box.bottom) / 2,
          horizontalOffset:
            (label.left + label.right - box.left - box.right) / 2,
        };
      }),
    );

  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/settings");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "읽기 설정",
    );
    await expect(
      page.getByText("편안하게 읽기.", { exact: false }),
    ).toHaveCount(0);
    await expect(
      page.getByText("연출과 읽기 환경을 고르고", { exact: false }),
    ).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const gap = await page
      .getByText("읽기 모드", { exact: true })
      .evaluate((legend) => {
        const header = document.querySelector(".site-header")!;
        return (
          legend.getBoundingClientRect().top -
          header.getBoundingClientRect().bottom
        );
      });
    expect(gap).toBeCloseTo(width <= 640 ? 12 : 20, 0);
    await expect(
      page.getByText("기기의 움직임 줄이기 설정을 우선해요.", { exact: false }),
    ).toHaveCount(0);
    await expect(page.getByRole("status")).toHaveCount(0);
    const gaps = await page.locator(".settings-fieldset").evaluate((form) => {
      const groups = [...form.querySelectorAll(".fs-fieldset")];
      const previous = groups.at(-2)!.querySelector(".fs-toggle-group")!;
      const last = groups.at(-1)!;
      return {
        betweenOptions:
          last.querySelector("legend")!.getBoundingClientRect().top -
          previous.getBoundingClientRect().bottom,
        beforeRecords:
          form.nextElementSibling!.getBoundingClientRect().top -
          last.querySelector(".fs-toggle-group")!.getBoundingClientRect()
            .bottom,
      };
    });
    expect(gaps.beforeRecords).toBeCloseTo(gaps.betweenOptions, 0);
    const options = await measureOptions();
    expect(options).toHaveLength(11);
    for (const option of options) {
      expect(option.height).toBeGreaterThanOrEqual(width <= 640 ? 38 : 44);
      if (width <= 640) expect(option.height).toBeLessThan(40);
      expect(Math.abs(option.verticalOffset)).toBeLessThan(2);
      expect(Math.abs(option.horizontalOffset)).toBeLessThan(2);
    }
  }

  await page.goto("/read/post-office");
  await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
  await page.getByRole("button", { name: "설정", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const readerOptions = await measureOptions();
  expect(readerOptions).toHaveLength(11);
  expect(
    readerOptions.every(
      ({ height, verticalOffset }) =>
        height >= 38 && height < 40 && Math.abs(verticalOffset) < 2,
    ),
  ).toBe(true);
});
