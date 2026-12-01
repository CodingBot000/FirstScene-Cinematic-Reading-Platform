import { expect, test, type Locator } from "@playwright/test";

const searchName = "제목·저자·키워드 검색";

async function typeAndFollowLink(search: Locator, value: string, href: string) {
  // Keep the text input and link click within one browser task.
  await search.evaluate(
    (input, { value, href }) => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )!.set!;
      setValue.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      document
        .querySelector<HTMLAnchorElement>(`nav a[href="${href}"]`)!
        .click();
    },
    { value, href },
  );
}

test("discover separates 2 originals, 20 readable classics and 34 unpublished concepts", async ({
  page,
}) => {
  await page.goto("/discover");
  await expect(page).toHaveTitle("탐색 | FirstScene");
  await expect(
    page.getByRole("heading", { level: 1, name: "탐색", exact: true }),
  ).toHaveCSS("clip-path", "inset(50%)");
  const results = page.getByRole("status");
  await expect(results).toHaveText("56편의 이야기");
  await expect(results).toHaveCSS("clip-path", "inset(50%)");
  await expect(
    page.getByText(/지금 읽을 수 있는 오리지널 \d+편과 고전/),
  ).toHaveCount(0);
  await expect(page.locator(".discovery-finished-card")).toHaveCount(2);
  await expect(page.locator(".discovery-classic-card")).toHaveCount(20);
  await expect(page.locator(".discovery-preview-card")).toHaveCount(34);

  await page.getByRole("radio", { name: /지금 읽기 22/ }).check();
  await expect(page.getByRole("status")).toContainText("22편의 이야기");
  await expect(page.locator(".discovery-preview-card")).toHaveCount(0);
  await expect(page.locator(".discovery-finished-card")).toHaveCount(2);
  await expect(page.locator(".discovery-classic-card")).toHaveCount(20);

  await page.getByRole("radio", { name: /공개 예정 34/ }).check();
  await expect(page.locator(".discovery-preview-card")).toHaveCount(34);
  await expect(page.locator(".discovery-finished-card")).toHaveCount(0);
  await expect(page.locator(".discovery-classic-card")).toHaveCount(0);

  await page
    .getByRole("button", { name: /새벽 0시의 복원실, 공개 준비 중 안내 열기/ })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(
    "본문과 읽기 기능은 아직 공개되지 않았습니다.",
  );
  await expect(dialog).not.toContainText(/\d+편은 지금 읽을 수 있습니다/);
  await expect(
    dialog.getByRole("link", { name: "지금 읽을 수 있는 작품 보기" }),
  ).toHaveAttribute("href", "/discover?status=ready");
  await dialog.getByRole("button", { name: "닫기" }).click();
});

test("genre and title filtering preserve query URL and remain keyboard operable", async ({
  page,
}) => {
  await page.goto("/discover");
  await page.getByRole("radio", { name: /공개 예정 34/ }).check();
  const genres = page.getByRole("group", { name: "예정작 장르" });
  await genres.getByRole("radio", { name: "모든 장르" }).focus();
  await page.keyboard.press("ArrowRight");
  const sciFi = genres.getByRole("radio", { name: "SF · 시간" });
  await expect(sciFi).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(
    genres.getByRole("radio", { name: "미스터리 · 도시" }),
  ).toBeChecked();
  await expect(page.locator(".discovery-preview-card")).toHaveCount(7);
  await expect(page).toHaveURL(/status=coming&genre=city$/);

  const search = page.getByRole("searchbox", { name: searchName });
  await search.fill("지도");
  await expect(page.locator(".discovery-preview-card")).toHaveCount(1);
  await expect(page.getByRole("status")).toContainText("1편의 이야기");
  await expect(page).toHaveURL(/q=/);

  await page.getByRole("button", { name: "필터 초기화" }).click();
  await expect(page.locator(".discovery-preview-card")).toHaveCount(34);
  await expect(page.getByRole("status")).toContainText("56편의 이야기");
});

test("restoring all discovery results keeps moving cards below the filters", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });

  for (const width of [1440, 960]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/discover");

    for (const {
      group,
      option,
      query,
      reset,
      resetGroup = group,
      resetQuery = "",
      count = 56,
    } of [
      {
        group: "공개 상태",
        option: "공개 예정 34",
        query: "?status=coming",
        reset: "전체 56",
      },
      {
        group: "분위기 (고전 제외)",
        option: "잔잔함",
        query: "?mood=calm",
        reset: "모든 분위기",
      },
      {
        group: "예정작 장르",
        option: "미스터리 · 도시",
        query: "?status=coming&genre=city",
        reset: "모든 장르",
        resetQuery: "?status=coming",
        count: 34,
      },
      {
        group: "예정작 장르",
        option: "미스터리 · 도시",
        query: "?status=coming&genre=city",
        resetGroup: "공개 상태",
        reset: "전체 56",
      },
    ]) {
      if (group === "예정작 장르")
        await page.getByRole("radio", { name: "공개 예정 34" }).check();
      const filters = page.getByRole("group", { name: group, exact: true });
      await filters.getByRole("radio", { name: option, exact: true }).check();
      await expect(page).toHaveURL((url) => url.search === query);

      // The settled grid can be correct even if cards cover the controls mid-motion.
      const frames = await page.evaluateHandle(() => {
        const violation = new Promise<string | null>((resolve) => {
          document.addEventListener(
            "change",
            () => {
              const startedAt = performance.now();
              function sample(now: number) {
                const catalog = document.querySelector(".discovery-catalog");
                if (!catalog) {
                  resolve("catalog missing during filter transition");
                  return;
                }
                const bounds = catalog.getBoundingClientRect();
                const visibleCards: DOMRect[] = [];
                for (const card of catalog.querySelectorAll("[data-flip-id]")) {
                  const rect = card.getBoundingClientRect();
                  const x = Math.round(rect.left - bounds.left);
                  const y = Math.round(rect.top - bounds.top);
                  if (x < -2 || y < -2 || rect.right > bounds.right + 2) {
                    resolve(
                      `${card.getAttribute("data-flip-id")} at (${x}, ${y})`,
                    );
                    return;
                  }
                  if (rect.bottom < 0 || rect.top > window.innerHeight)
                    continue;
                  if (
                    visibleCards.some(
                      (other) =>
                        rect.left < other.right - 2 &&
                        rect.right > other.left + 2 &&
                        rect.top < other.bottom - 2 &&
                        rect.bottom > other.top + 2,
                    )
                  ) {
                    resolve(
                      `${card.getAttribute("data-flip-id")} overlaps a card`,
                    );
                    return;
                  }
                  visibleCards.push(rect);
                }
                if (now - startedAt < 800) requestAnimationFrame(sample);
                else resolve(null);
              }
              requestAnimationFrame(sample);
            },
            { capture: true, once: true },
          );
        });
        return { violation };
      });
      try {
        await page
          .getByRole("group", { name: resetGroup, exact: true })
          .getByRole("radio", { name: reset, exact: true })
          .check();
        expect(
          await frames.evaluate(({ violation }) => violation),
          `${group} at ${width}px`,
        ).toBeNull();
        await expect(page.getByRole("status")).toHaveText(
          `${count}편의 이야기`,
        );
        await expect(page).toHaveURL(
          (url) => url.pathname === "/discover" && url.search === resetQuery,
        );
      } finally {
        await frames.dispose();
      }
    }
  }
});

test("discovery fits its filters beside their titles and brings results into view", async ({
  page,
}) => {
  for (const viewport of [
    { width: 320, height: 740 },
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/discover");
    await expect(page.getByText("THE FIRSTSCENE COLLECTION")).toHaveCount(0);
    await expect(page.getByText(searchName, { exact: true })).toHaveCount(0);
    await expect(
      page.getByRole("searchbox", { name: searchName }),
    ).toBeVisible();
    await expect(page.locator(".discovery-form .search-row")).toHaveCSS(
      "column-gap",
      viewport.width <= 640 ? "8px" : "12px",
    );
    await expect(page.locator(".discovery-preview-card")).toHaveCount(34);
    await expect(
      page.locator(".discovery-finished-card").first(),
    ).toBeInViewport({
      ratio: 0.25,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      ),
    ).toBe(true);

    await expect(page.getByRole("group", { name: "예정작 장르" })).toHaveCount(
      0,
    );
    await page.getByRole("radio", { name: /공개 예정 34/ }).check();
    for (const name of ["공개 상태", "분위기 (고전 제외)", "예정작 장르"]) {
      const group = page.getByRole("group", { name, exact: true });
      const title = await group
        .locator(".discovery-filter-title")
        .boundingBox();
      const firstOption = await group.getByRole("radio").first().boundingBox();
      expect(
        title &&
          firstOption &&
          firstOption.x >= title.x + title.width &&
          Math.abs(firstOption.y - title.y) < 1,
        name + " options start beside the title",
      ).toBe(true);
    }
  }
});

test("mobile catalog keeps input entered before hydration and restores search history", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/discover?q=" + encodeURIComponent("동백꽃"));
  const search = page.getByRole("searchbox", { name: searchName });
  const results = page.getByRole("status");
  await expect(search).toHaveValue("동백꽃");
  await expect(results).toContainText("1편의 이야기");

  let allowScripts!: () => void;
  const scripts = new Promise<void>((resolve) => {
    allowScripts = resolve;
  });
  let heldRequests = 0;
  await page.route("**/_next/static/**/*.js", async (route) => {
    heldRequests += 1;
    await scripts;
    await route.continue();
  });

  try {
    await page.goto("/discover", { waitUntil: "commit" });
    await expect.poll(() => heldRequests).toBeGreaterThan(0);
    await search.fill("존재하지않는이야기");
    await expect(search).toBeFocused();
    await expect(results).toContainText("56편의 이야기");
  } finally {
    allowScripts();
  }
  await expect(results).toHaveText("0편의 이야기");
  await expect(search).toHaveValue("존재하지않는이야기");
  await expect(search).toBeFocused();
  await expect(page).toHaveURL(/\/discover\?q=/);

  await search.fill("빛");
  await search.fill("우체국");
  await expect(results).toContainText("1편의 이야기");
  await expect(
    page.getByRole("heading", { name: "빛을 접어 보내는 우체국" }),
  ).toBeVisible();
  await expect(page).toHaveURL(
    new RegExp("/discover\\?q=" + encodeURIComponent("우체국") + "$"),
  );
  await page.getByRole("button", { name: "필터 초기화" }).click();
  await expect(search).toHaveValue("");
  await expect(results).toContainText("56편의 이야기");
  await expect(page).toHaveURL(/\/discover$/);

  await page.goBack();
  await expect(search).toHaveValue("동백꽃");
  await expect(results).toContainText("1편의 이야기");
  await page.goForward();
  await expect(search).toHaveValue("");
  await expect(results).toContainText("56편의 이야기");
});

test("discover resets through the menu without a document or RSC request and restores history", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/discover");
  const search = page.getByRole("searchbox", { name: searchName });
  const discover = page.getByRole("link", { name: "탐색", exact: true });
  const results = page.getByRole("status");
  const requests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname !== "/discover") return;
    const headers = request.headers();
    if (
      request.isNavigationRequest() ||
      (headers["rsc"] &&
        !headers["next-router-prefetch"] &&
        !headers["next-router-segment-prefetch"])
    )
      requests.push(request.url());
  });

  await expect(search).toHaveAttribute("placeholder", searchName);
  await search.fill("동백꽃");
  await expect(page).toHaveURL(/\?q=/);
  await expect(results).toHaveText("1편의 이야기");
  await discover.click();
  await expect(page).toHaveURL(/\/discover$/);
  await expect(search).toHaveValue("");
  await expect(results).toHaveText("56편의 이야기");

  await page.goBack();
  await expect(search).toHaveValue("동백꽃");
  await expect(results).toHaveText("1편의 이야기");
  await page.goForward();
  await expect(search).toHaveValue("");
  await expect(results).toHaveText("56편의 이야기");

  await typeAndFollowLink(search, "김유정", "/discover");
  await page.clock.runFor(250);
  await expect(search).toHaveValue("");
  await expect(results).toHaveText("56편의 이야기");
  await expect(page).toHaveURL(/\/discover$/);
  expect(requests).toEqual([]);
});

test("a pending search leaves a slow navigation to the library intact", async ({
  page,
}) => {
  await page.clock.install();
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let held = 0;
  await page.route("**/library**", async (route) => {
    if (new URL(route.request().url()).pathname === "/library") {
      held++;
      await pending;
    }
    await route.continue();
  });

  try {
    await page.goto("/discover");
    const search = page.getByRole("searchbox", { name: searchName });
    await typeAndFollowLink(search, "동백꽃", "/library");
    await expect.poll(() => held).toBeGreaterThan(0);
    await page.clock.runFor(250);
    await expect(page).toHaveURL(/\/discover$/);
  } finally {
    release();
  }

  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByRole("heading", { name: "내 서재" })).toBeVisible();
});

test("discover keeps focus and waits for Korean composition before applying the query", async ({
  page,
}) => {
  await page.goto("/discover");
  const search = page.getByRole("searchbox", { name: searchName });
  const results = page.getByRole("status");
  await search.focus();
  await search.dispatchEvent("compositionstart");
  await search.fill("동백꼬");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("동백꼬");
  await expect(results).toHaveText("56편의 이야기");
  await expect(page).toHaveURL(/\/discover$/);

  await search.fill("동백꽃");
  await search.dispatchEvent("compositionend", { data: "동백꽃" });
  await expect(search).toBeFocused();
  await expect(results).toHaveText("1편의 이야기");
  await expect(page).toHaveURL(/\?q=/);
  await page.reload();
  await expect(search).toHaveValue("동백꽃");
  await expect(results).toHaveText("1편의 이야기");
});

test("discover restores legacy and canonical genre links", async ({ page }) => {
  for (const params of ["genre=city", "status=coming&genre=city"]) {
    await page.goto("/discover?" + params);
    await expect(
      page.getByRole("radio", { name: /공개 예정 34/ }),
    ).toBeChecked();
    await expect(
      page.getByRole("radio", { name: "미스터리 · 도시" }),
    ).toBeChecked();
    await expect(page.locator(".discovery-preview-card")).toHaveCount(7);
  }
  await page.goto("/discover?status=ready&genre=city");
  await expect(page.getByRole("radio", { name: /지금 읽기 22/ })).toBeChecked();
  await expect(page.getByRole("group", { name: "예정작 장르" })).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("22편의 이야기");
});

test.describe("discover works without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("server-rendered catalog respects ready status", async ({ page }) => {
    await page.goto("/discover?status=ready");
    await expect(page.locator(".discovery-finished-card")).toHaveCount(2);
    await expect(page.locator(".discovery-classic-card")).toHaveCount(20);
    await expect(page.locator(".discovery-preview-card")).toHaveCount(0);
    await expect(page.getByRole("status")).toContainText("22편의 이야기");
    await page.getByRole("searchbox").fill("동백꽃");
    await page.getByRole("button", { name: "검색", exact: true }).click();
    await expect(page).toHaveURL(
      (url) =>
        url.searchParams.get("q") === "동백꽃" &&
        url.searchParams.get("status") === "ready",
    );
    await expect(page.getByRole("status")).toContainText("1편의 이야기");

    const query = new URLSearchParams();
    query.append("q", "동백꽃".normalize("NFD"));
    query.append("q", "수심 없는 역");
    query.append("status", "ready");
    query.append("status", "coming");
    query.set("genre", "city");
    await page.goto("/discover?" + query.toString());
    await expect(page.getByRole("searchbox")).toHaveValue("동백꽃");
    await expect(page.locator(".discovery-classic-card")).toHaveCount(1);
    await expect(page.locator(".discovery-preview-card")).toHaveCount(0);
  });

  test("GET forms keep the selected availability when submitting a genre", async ({
    page,
  }) => {
    await page.goto("/discover");
    const submit = page.getByRole("button", { name: "검색", exact: true });
    await page.getByRole("radio", { name: /공개 예정 34/ }).check();
    await submit.click();
    await expect(
      page.getByRole("radio", { name: /공개 예정 34/ }),
    ).toBeChecked();
    await expect(page.locator(".discovery-preview-card")).toHaveCount(34);
    await page.getByRole("radio", { name: "미스터리 · 도시" }).check();
    await submit.click();
    await expect(page).toHaveURL(/status=coming.*genre=city/);
    await expect(
      page.getByRole("radio", { name: "미스터리 · 도시" }),
    ).toBeChecked();
    await expect(page.locator(".discovery-preview-card")).toHaveCount(7);

    await page.getByRole("radio", { name: /전체 56/ }).check();
    await submit.click();
    await expect(page.getByRole("radio", { name: /전체 56/ })).toBeChecked();
    await expect(page.getByRole("group", { name: "예정작 장르" })).toHaveCount(
      0,
    );
    await expect(page.getByRole("status")).toHaveText("56편의 이야기");
  });
});
