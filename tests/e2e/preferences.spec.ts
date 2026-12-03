import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { confirmResume, resumePrompt } from "./reader-fixtures";
import {
  LOCAL_CACHE_KEY,
  defaultPreferences,
} from "../../apps/web/lib/reading-cache";
const story = JSON.parse(
  readFileSync("content/generated/stories/post-office.json", "utf8"),
);
const saved = {
  storyId: story.id,
  contentVersion: story.version,
  contentHash: story.contentHash,
  sceneId: "mail-s03",
  beatId: "mail-s03-b02",
  fraction: 0.3,
  furthestOrdinal: 26,
  completed: false,
};
async function seed(
  page: Page,
  mode: "plain" | "cinematic" = "plain",
  anchor: typeof saved | null = null,
) {
  await page.addInitScript(
    ({ key, value }) => {
      if (localStorage.getItem(key) === null)
        localStorage.setItem(key, JSON.stringify(value));
    },
    {
      key: LOCAL_CACHE_KEY,
      value: {
        schemaVersion: 1,
        sessionEpoch: null,
        expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
        preferences: { ...defaultPreferences, mode },
        anchors: anchor ? { [story.id]: anchor } : {},
      },
    },
  );
}
async function ready(page: Page) {
  await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
}
async function jump(page: Page, id: string) {
  await ready(page);
  await page.locator("#" + id).evaluate((element) => {
    const r = element.getBoundingClientRect();
    scrollTo({
      top: scrollY + r.top + r.height * 0.3 - innerHeight * 0.42,
      behavior: "instant",
    });
  });
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-beat",
    id,
  );
}
test("reading defaults follow viewport width and an explicit 20px stays fixed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/read/post-office");
  await ready(page);
  const paragraph = page.locator("#mail-s01-b01");
  await expect(paragraph).toHaveCSS("font-size", "13px");

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(paragraph).toHaveCSS("font-size", "20px");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(paragraph).toHaveCSS("font-size", "13px");

  const settings = page.getByRole("button", { name: "설정", exact: true });
  const dialog = page.getByRole("dialog", { name: "읽기 설정" });
  const defaultSize = dialog.getByRole("radio", { name: "기본", exact: true });
  await settings.click();
  await expect(defaultSize).toBeChecked();
  await dialog.getByRole("radio", { name: "20px", exact: true }).check();
  await expect(paragraph).toHaveCSS("font-size", "20px");
  await page.keyboard.press("Escape");
  await page.reload();
  await ready(page);
  await expect(paragraph).toHaveCSS("font-size", "20px");

  await page.goto("/read/classic-camellias");
  await ready(page);
  const classicParagraph = page.locator("[data-classic-text] > p").first();
  await expect(classicParagraph).toHaveCSS("font-size", "20px");
  await settings.click();
  await defaultSize.check();
  await expect(classicParagraph).toHaveCSS("font-size", "13px");
  await page.keyboard.press("Escape");
  await page.goto("/read/post-office");
  await ready(page);
  await expect(paragraph).toHaveCSS("font-size", "13px");
});

test("P03 QA-R05 local font/mode/theme preferences and anchor survive actual reload", async ({
  page,
}, testInfo) => {
  if (testInfo.project.name === "webkit")
    await page.addInitScript(() => {
      const events: unknown[] = [];
      Object.defineProperty(window, "__firstsceneScrollTrace", {
        value: events,
      });
      function record(type: string, args?: unknown) {
        if (events.length >= 200) return;
        const p = document
          .getElementById("mail-s03-b02")
          ?.getBoundingClientRect();
        let anchor: unknown = null;
        try {
          const a = JSON.parse(
            localStorage.getItem("firstscene:cache:v1") ?? "{}",
          ).anchors?.["post-office"];
          if (a) anchor = { beatId: a.beatId, fraction: a.fraction };
        } catch {
          /* Diagnostics preserve the actual denied-storage behavior. */
        }
        events.push({
          type,
          args,
          time: performance.now(),
          y: scrollY,
          top: p?.top,
          height: p?.height,
          beat: document
            .querySelector(".fs-reader")
            ?.getAttribute("data-active-beat"),
          locked: document.body?.getAttribute("data-scroll-locked"),
          width: document.body?.getBoundingClientRect().width,
          activeTag: document.activeElement?.tagName,
          activeText: document.activeElement?.textContent?.slice(0, 30),
          dialog: Boolean(document.querySelector('[role="dialog"]')),
          toolbar: document
            .querySelector(".fs-reading-toolbar")
            ?.getBoundingClientRect().top,
          viewportHeight: innerHeight,
          visualOffset: visualViewport?.offsetTop,
          anchor,
        });
      }
      const original = window.scrollTo;
      window.scrollTo = function (...args: unknown[]) {
        record("scrollTo", args);
        Reflect.apply(original, window, args);
      } as typeof window.scrollTo;
      window.addEventListener("scroll", () => record("scroll"), {
        passive: true,
      });
      for (const event of ["pointerdown", "pointerup", "click", "focusin"])
        window.addEventListener(event, () => record(event), true);
    });
  await page.goto("/read/post-office");
  await ready(page);
  await jump(page, saved.beatId);
  await page.getByRole("button", { name: "설정", exact: true }).click();
  await page.getByRole("radio", { name: "24px", exact: true }).check();
  await page.getByRole("radio", { name: "일반 읽기", exact: true }).check();
  await page.getByRole("radio", { name: "밝게", exact: true }).check();
  await page.keyboard.press("Escape");
  if (testInfo.project.name === "webkit") {
    const frames = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const frames: unknown[] = [];
          const sample = () => {
            const p = document
              .getElementById("mail-s03-b02")!
              .getBoundingClientRect();
            frames.push({
              y: scrollY,
              top: p.top,
              height: p.height,
              beat: document
                .querySelector(".fs-reader")
                ?.getAttribute("data-active-beat"),
              bodyStyle: document.body.getAttribute("style"),
              locked: document.body.getAttribute("data-scroll-locked"),
              width: document.body.getBoundingClientRect().width,
              overflow: getComputedStyle(document.body).overflowY,
              active: document.activeElement?.textContent?.slice(0, 40),
            });
            if (frames.length < 30) requestAnimationFrame(sample);
            else resolve(frames);
          };
          requestAnimationFrame(sample);
        }),
    );
    writeFileSync(
      `evidence/qa/webkit-anchor-frames-${testInfo.repeatEachIndex}.json`,
      JSON.stringify(frames, null, 2),
    );
    const events = await page.evaluate(() =>
      Reflect.get(window, "__firstsceneScrollTrace"),
    );
    writeFileSync(
      `evidence/qa/webkit-anchor-trace-${testInfo.repeatEachIndex}.json`,
      JSON.stringify(events, null, 2),
    );
  }
  await expect(page.locator("#" + saved.beatId)).toHaveCSS("font-size", "24px");
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-beat",
    saved.beatId,
  );
  await expect
    .poll(() =>
      page.locator("#" + saved.beatId).evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return (
          rect.top <= innerHeight * 0.42 && rect.bottom >= innerHeight * 0.42
        );
      }),
    )
    .toBe(true);
  await expect
    .poll(() =>
      page.evaluate(
        (key) =>
          JSON.parse(localStorage.getItem(key) ?? "{}").anchors?.["post-office"]
            ?.beatId,
        LOCAL_CACHE_KEY,
      ),
    )
    .toBe(saved.beatId);
  await page.reload();
  await ready(page);
  await confirmResume(page);
  await expect(page.locator(".fs-reader")).toHaveClass(/fs-reader-plain/);
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-theme",
    "light",
  );
  await expect(page.locator("#" + saved.beatId)).toHaveCSS("font-size", "24px");
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-beat",
    saved.beatId,
  );
  await page.goto("/settings");
  await expect(
    page.getByRole("radio", { name: "24px", exact: true }),
  ).toBeChecked();
  await page.getByRole("radio", { name: "18px", exact: true }).check();
  await page.goto("/read/post-office");
  await ready(page);
  await confirmResume(page);
  await expect(page.locator("#" + saved.beatId)).toHaveCSS("font-size", "18px");
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-beat",
    saved.beatId,
  );
});
test("P03 QA-R06 explicit hash beats saved anchor; unknown/malformed hash is neutral first-scene fallback", async ({
  page,
}) => {
  await seed(page, "plain", saved);
  await page.goto("/read/post-office#main");
  await ready(page);
  await confirmResume(page);
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-beat",
    saved.beatId,
  );
  await expect(
    page.getByText("이 문장 위치를 찾지 못해 첫 장면을 표시해요."),
  ).toHaveCount(0);
  await page.goto("/read/post-office#mail-s04-b03");
  await ready(page);
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-beat",
    "mail-s04-b03",
  );
  await page.goto("/read/post-office#%E0%A4");
  await ready(page);
  await expect(
    page.getByText("이 문장 위치를 찾지 못해 첫 장면을 표시해요.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-scene",
    "mail-s01",
  );
});

test.describe("reader without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the skip link moves keyboard focus to the rendered main landmark", async ({
    page,
  }) => {
    await page.goto("/read/post-office");
    const skip = page.getByRole("link", { name: "본문 바로가기" });
    await skip.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
    await expect(page.getByRole("main")).toBeFocused();
    await expect(
      page.getByRole("main").getByRole("heading", { level: 1 }),
    ).toHaveText("빛을 접어 보내는 우체국");
  });
});

test("reader dialogs stay in the selected reading theme and return focus", async ({
  page,
}) => {
  await seed(page);
  await page.goto("/read/post-office");
  await ready(page);
  const settings = page.getByRole("button", { name: "설정", exact: true });
  const toc = page.getByRole("button", { name: "목차", exact: true });
  const dialog = page.getByRole("dialog");
  await toc.click();
  await expect(dialog).toHaveAttribute("data-theme", "dark");
  const darkBackground = await dialog.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  await page.keyboard.press("Escape");
  await expect(toc).toBeFocused();
  await settings.click();
  await expect(dialog).toHaveCSS("background-color", darkBackground);
  await dialog.getByRole("radio", { name: "밝게", exact: true }).check();
  await expect(dialog).toHaveAttribute("data-theme", "light");
  await expect(dialog).not.toHaveCSS("background-color", darkBackground);
  await expect(page.locator(".reader-page")).toHaveAttribute(
    "data-theme",
    "light",
  );
  await dialog.getByRole("button", { name: "닫기", exact: true }).click();
  await expect(settings).toBeFocused();
  await toc.click();
  await expect(dialog).toHaveAttribute("data-theme", "light");
  await dialog.getByRole("link", { name: /사라진 주소/ }).click();
  await expect(
    page.getByRole("heading", { name: /사라진 주소/ }),
  ).toBeFocused();
});

test("sentence bookmark targets sit beside text in narrow and wide layouts", async ({
  page,
}) => {
  await seed(page);
  await page.goto("/read/post-office");
  await ready(page);
  for (const font of [18, 24]) {
    await page.getByRole("button", { name: "설정", exact: true }).click();
    await page.getByRole("radio", { name: font + "px", exact: true }).check();
    await page.keyboard.press("Escape");
    for (const width of [320, 390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const paragraph = page.locator("#mail-s01-b04");
      const bookmark = paragraph
        .locator("..")
        .getByRole("button", { name: "이 문장 저장" });
      await expect(paragraph).toHaveCSS("font-size", font + "px");
      const dimensions = await paragraph.evaluate((element) => {
        const text = element.getBoundingClientRect();
        const control = element
          .parentElement!.querySelector("button")!
          .getBoundingClientRect();
        return {
          xOverlap: text.right - control.left,
          yOffset: Math.abs(text.top - control.top),
          fits:
            control.right <= innerWidth &&
            document.documentElement.scrollWidth <= innerWidth,
        };
      });
      expect(dimensions.xOverlap).toBeLessThanOrEqual(0);
      expect(dimensions.yOffset).toBeLessThan(2);
      expect(dimensions.fits).toBe(true);
      const size = await bookmark.boundingBox();
      expect(size?.width).toBeGreaterThanOrEqual(44);
      expect(size?.height).toBeGreaterThanOrEqual(44);
    }
  }
});
test("P03 QA-R07 declining resume keeps chapter one even when fonts finish loading later", async ({
  page,
}) => {
  await seed(page, "plain", saved);
  await page.addInitScript(() => {
    let release!: () => void;
    const ready = new Promise<void>((resolve) => {
      release = resolve;
    });
    Object.defineProperty(document, "fonts", {
      value: { ready },
      configurable: true,
    });
    Object.defineProperty(window, "releaseFontReady", {
      value: () => release(),
      configurable: true,
    });
  });
  await page.goto("/read/post-office");
  await ready(page);
  const dialog = resumePrompt(page);
  await expect(dialog).toBeVisible();
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-scene",
    "mail-s01",
  );
  const actions = dialog.locator(".fs-dialog-actions");
  const buttons = actions.getByRole("button");
  await expect(buttons).toHaveCount(2);
  const footer = (await actions.boundingBox())!;
  const confirm = (await buttons.last().boundingBox())!;
  expect(
    footer.x + footer.width - confirm.x - confirm.width,
  ).toBeLessThanOrEqual(1);
  await actions.getByRole("button", { name: "취소", exact: true }).click();
  await page.evaluate(() =>
    (window as unknown as { releaseFontReady: () => void }).releaseFontReady(),
  );
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-scene",
    "mail-s01",
  );
});
test("P03 plain entry requests zero actual GSAP-containing chunks", async ({
  page,
}) => {
  await seed(page, "plain");
  const dir = "apps/web/.next/static/chunks";
  const gsap = new Set(
    readdirSync(dir, { recursive: true })
      .filter(
        (file): file is string =>
          typeof file === "string" && file.endsWith(".js"),
      )
      .filter((file) => {
        const body = readFileSync(path.join(dir, file), "utf8");
        return body.includes("3.15.1") && body.includes("gsap");
      })
      .map((file) => path.basename(file)),
  );
  expect(gsap.size).toBeGreaterThan(0);
  const requested: string[] = [];
  page.on("request", (request) => {
    const file = new URL(request.url()).pathname.split("/").at(-1)!;
    if (gsap.has(file)) requested.push(file);
  });
  await page.goto("/read/post-office");
  await ready(page);
  await jump(page, "mail-s04-b04");
  await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
  await expect(page.locator(".fs-save-status")).toHaveCount(0);
  expect(requested).toEqual([]);
  await expect(page.locator(".fs-reader-stage")).toHaveCount(0);
  await expect(page.locator(".fs-effect-clone")).toHaveCount(0);
});
test("P03 storage denied keeps text and current preference choice with honest status", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(Storage.prototype, "setItem", {
      value: () => {
        throw new DOMException("quota", "QuotaExceededError");
      },
      configurable: true,
    }),
  );
  await page.goto("/read/post-office");
  await ready(page);
  await page.getByRole("button", { name: "설정", exact: true }).click();
  await page.getByRole("radio", { name: "24px", exact: true }).check();
  await expect(page.getByRole("status")).toContainText("현재 화면");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-beat]")).toHaveCount(36);
  await expect(page.locator("#mail-s01-b01")).toHaveCSS("font-size", "24px");
});
test("P03 TOC moves focus to the selected scene heading and leaves one document scroll", async ({
  page,
}) => {
  await page.goto("/read/post-office");
  await ready(page);
  await page.getByRole("button", { name: "목차", exact: true }).click();
  await page.getByRole("link", { name: "03 사라진 주소", exact: true }).click();
  await expect(page.locator("#mail-s03")).toBeFocused();
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-scene",
    "mail-s03",
  );
});
