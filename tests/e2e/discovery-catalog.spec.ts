import { expect, test } from "@playwright/test";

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
  const genres = page.getByRole("group", { name: "장르 컬렉션" });
  await genres.getByRole("radio", { name: "모든 장르" }).focus();
  await page.keyboard.press("ArrowRight");
  const sciFi = genres.getByRole("radio", { name: "SF · 시간" });
  await expect(sciFi).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(
    genres.getByRole("radio", { name: "미스터리 · 도시" }),
  ).toBeChecked();
  await expect(page.locator(".discovery-preview-card")).toHaveCount(7);
  await expect(page).toHaveURL(/genre=city/);

  const search = page.getByRole("searchbox", { name: "작품 제목 검색" });
  await search.fill("지도");
  await expect(page.locator(".discovery-preview-card")).toHaveCount(1);
  await expect(page.getByRole("status")).toContainText("1편의 이야기");
  await expect(page).toHaveURL(/q=/);

  await page.getByRole("button", { name: "필터 초기화" }).click();
  await expect(page.locator(".discovery-preview-card")).toHaveCount(34);
  await expect(page.getByRole("status")).toContainText("56편의 이야기");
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
    await expect(page.getByText("작품 제목 검색", { exact: true })).toHaveCount(
      0,
    );
    await expect(
      page.getByRole("searchbox", { name: "작품 제목 검색" }),
    ).toBeVisible();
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

    for (const name of ["공개 상태", "분위기", "장르 컬렉션"]) {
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
  const search = page.getByRole("searchbox", { name: "작품 제목 검색" });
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
});
