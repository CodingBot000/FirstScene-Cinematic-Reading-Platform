import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { Story } from "@firstscene/story-schema";
import {
  installLifecycleProbe,
  lifecycleSnapshot,
} from "../performance/probes";
async function jump(page: Page, id: string) {
  if (new URL(page.url()).pathname.startsWith("/read/"))
    await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
      "data-reader-ready",
      "true",
    );
  await page.locator("#" + id).evaluate((element) => {
    const rect = element.getBoundingClientRect();
    scrollTo({
      top: scrollY + rect.top + rect.height * 0.1 - innerHeight * 0.42,
      behavior: "instant",
    });
  });
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-beat",
    id,
  );
}
test("P03 QA-R02/R03 jump/reverse resolves scene and local mood with at most2stage layers", async ({
  page,
}) => {
  await page.goto("/read/post-office");
  await jump(page, "mail-s04-b03");
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-active-scene",
    "mail-s04",
  );
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-mood",
    "climax",
  );
  expect(await page.locator("[data-scene-layer]").count()).toBe(2);
  await jump(page, "mail-s01-b05");
  await expect(page.locator(".fs-reader")).toHaveAttribute("data-mood", "calm");
  await expect(page.locator("[data-beat]")).toHaveCount(36);
});
test("P03 QA-R03/U05 reverse playback decorates visible prose once per return", async ({
  page,
}) => {
  await page.goto("/read/post-office");
  const paragraph = page.locator("#mail-s01-b04");
  const overlay = paragraph.locator(".fs-effect-clone");
  const original = paragraph.locator(".fs-effect-original");
  const prose = "보낸 사람 칸에는 아무 이름도 없었다.";
  const moveTo = (viewportFraction: number) =>
    paragraph.evaluate(async (element, fraction) => {
      const { top } = element.getBoundingClientRect();
      scrollTo({
        top: scrollY + top - innerHeight * fraction,
        behavior: "instant",
      });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    }, viewportFraction);

  await jump(page, "mail-s01-b04");
  await expect(overlay).toBeVisible();
  await expect(original).toHaveCSS("opacity", "0");
  await expect(overlay).not.toHaveAttribute("data-text-effect-replay", "");
  const firstSnapshot = await paragraph.ariaSnapshot();
  expect(firstSnapshot.split(prose).length - 1).toBe(1);
  await expect(overlay).toHaveCount(0);

  await moveTo(-0.15);
  await expect(paragraph).not.toBeInViewport();
  await expect(paragraph).toHaveCSS("opacity", "1");
  await moveTo(0.24);
  await expect(overlay).toHaveAttribute("data-text-effect-replay", "");
  await expect(original).toHaveCSS("opacity", "1");
  await expect(original).toHaveText(prose);
  await expect(paragraph).not.toHaveAttribute("data-text-effect-pending", "");
  const replaySnapshot = await paragraph.ariaSnapshot();
  expect(replaySnapshot.split(prose).length - 1).toBe(1);

  // Finishing after re-entry must not start a second replay at the line.
  await expect(overlay).toHaveCount(0);
  await moveTo(0.72);
  await expect(overlay).toHaveCount(0);
  await expect(paragraph).toHaveText(prose);

  await moveTo(0.35);
  await expect(overlay).toHaveCount(0);
  await moveTo(0.65);
  await expect(overlay).toHaveAttribute("data-text-effect-replay", "");
  await expect(original).toHaveCSS("opacity", "1");
  await expect(
    page.getByRole("button", { name: "효과 건너뛰기", exact: true }),
  ).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(overlay).toHaveCount(0);
  await expect(paragraph).toHaveText(prose);
});
test("scrolling away from a running text effect preserves its timeline", async ({
  page,
}) => {
  await page.goto("/read/tide-station");
  const first = page.locator("#tide-s02-b04");
  const overlay = first.locator(".fs-effect-clone");
  const skip = page.getByRole("button", { name: "즉시 표시", exact: true });
  await jump(page, "tide-s02-b04");
  await expect(overlay).toHaveAttribute("data-text-effect", "sentence-reveal");
  const originalOverlay = await overlay.elementHandle();

  // Off-screen playback continues, while a different visible passage may start.
  await jump(page, "tide-s01-b01");
  await expect(overlay).toHaveCount(1);
  await expect(
    page.locator("#tide-s02-b04 + .fs-show-immediately"),
  ).toBeHidden();

  await jump(page, "tide-s01-b04");
  await expect(page.locator("#tide-s01-b04 .fs-effect-clone")).toBeAttached();
  await expect(overlay).toHaveCount(1);
  await expect(skip).toHaveCount(1);

  await jump(page, "tide-s02-b04");
  expect(await originalOverlay!.evaluate((node) => node.isConnected)).toBe(
    true,
  );
  await expect(skip).toHaveCount(1);
  await expect(overlay).toHaveCount(0);
  await expect(first.locator('[aria-hidden="true"]')).toHaveCount(0);
});
test("unread effect text is concealed until arrival and revealed when effects are turned off", async ({
  page,
}) => {
  await page.goto("/read/post-office");
  const marked = page.locator("#mail-s01-b04");
  const later = page.locator("#mail-s03-b02");
  await expect(marked).toHaveCSS("opacity", "0");
  await expect(later).toHaveCSS("opacity", "0");
  await expect(page.locator("#mail-s01-b05")).toHaveCSS("opacity", "1");
  const placeAt = (viewportFraction: number) =>
    marked.evaluate(async (element, fraction) => {
      const { top } = element.getBoundingClientRect();
      scrollTo({
        top: scrollY + top - innerHeight * fraction,
        behavior: "instant",
      });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    }, viewportFraction);
  await placeAt(0.62);
  await expect(marked).toBeInViewport();
  await expect(marked).toHaveCSS("opacity", "0");
  const before = await marked.boundingBox();

  await placeAt(0.58);
  await expect(marked.locator(".fs-effect-clone")).toBeAttached();
  await expect(marked).toHaveCSS("opacity", "1");
  expect((await marked.boundingBox())?.height).toBe(before?.height);
  await expect(marked.locator(".fs-effect-clone")).toHaveCount(0);
  await expect(marked).toHaveText("보낸 사람 칸에는 아무 이름도 없었다.");
  await jump(page, "mail-s01-b02");
  await expect(marked).toHaveCSS("opacity", "1");

  await jump(page, "mail-s02-b01");
  const running = page.locator("#mail-s02-b01 .fs-effect-clone");
  await expect(running).toBeAttached();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(running).toHaveCount(0);
  await expect(later).toHaveCSS("opacity", "1");
  await expect(page.locator("[data-text-effect-pending]")).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(later).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: "설정", exact: true }).click();
  await page.getByRole("radio", { name: "효과 줄이기", exact: true }).check();
  await expect(later).toHaveCSS("opacity", "1");
  await expect(marked).toHaveCSS("opacity", "1");
  await expect(page.locator(".fs-effect-clone")).toHaveCount(0);
});
test("a fast scroll plays effect text that crosses the trigger and stays on screen", async ({
  page,
}) => {
  await page.goto("/read/post-office");
  const reader = page.locator(".fs-reader");
  const passage = page.locator("#mail-s03-b04");
  const overlay = passage.locator(".fs-effect-clone");
  const earlierOffscreen = page.locator("#mail-s02-b01");
  const moveTo = (viewportFraction: number) =>
    passage.evaluate((element, fraction) => {
      const { top } = element.getBoundingClientRect();
      scrollTo({
        top: scrollY + top - innerHeight * fraction,
        behavior: "instant",
      });
    }, viewportFraction);

  await expect(passage).toHaveAttribute("data-text-effect-pending", "");
  await moveTo(0.76);
  await expect(passage).toBeInViewport();
  await expect(passage).toHaveCSS("opacity", "0");
  const before = await passage.boundingBox();
  expect(before!.y).toBeGreaterThan(page.viewportSize()!.height * 0.6);
  expect(before!.height).toBeGreaterThan(0);

  await moveTo(0.17);
  await expect(passage).toBeInViewport();
  await expect(reader).not.toHaveAttribute("data-active-beat", "mail-s03-b04");
  await expect(overlay).toHaveAttribute("data-text-effect", "shake");
  await expect(passage).toHaveCSS("opacity", "1");
  expect((await passage.boundingBox())!.height).toBe(before!.height);
  await expect(earlierOffscreen).toHaveAttribute(
    "data-text-effect-pending",
    "",
  );
  await expect(
    page.getByRole("button", { name: "즉시 표시", exact: true }),
  ).toHaveCount(1);
  await expect(overlay).toHaveCount(0);
  await expect(passage).toHaveText("편지는 과거로 배달되지 않았다.");
});
test("P03 QA-R09 typewriter supports immediate show and Escape without leaving hidden text", async ({
  page,
}) => {
  await page.goto("/read/post-office");
  await jump(page, "mail-s04-b04");
  const paragraph = page.locator("#mail-s04-b04");
  const show = page.getByRole("button", { name: "즉시 표시", exact: true });
  await expect(show).toBeVisible();
  await show.click();
  await expect(paragraph).toHaveText(
    "“잘 도착해. 이번에는 네가 기다리는 곳으로.”",
  );
  await expect(paragraph.locator('[aria-hidden="true"]')).toHaveCount(0);
  await page.goto("/read/tide-station");
  const firstTransmission = page.locator("#tide-s01-b02");
  const tide = JSON.parse(
    readFileSync("content/generated/stories/tide-station.json", "utf8"),
  ) as Story;
  const original = tide.scenes[0]!.beats.find(
    (beat) => beat.id === "tide-s01-b02",
  )!.text;
  await jump(page, "tide-s01-b02");
  await expect(show).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(firstTransmission).toHaveText(original);
});
for (const id of ["post-office", "tide-station"]) {
  const story = JSON.parse(
    readFileSync(`content/generated/stories/${id}.json`, "utf8"),
  ) as Story;
  test(`all placed effects animate in ${story.id} and restore the original text`, async ({
    page,
  }) => {
    await page.goto(`/read/${story.id}`);
    const beats = story.scenes
      .flatMap((scene) => scene.beats)
      .filter((beat) => beat.effect !== "none");
    expect(beats).toHaveLength(8);
    expect(new Set(beats.map((beat) => beat.effect)).size).toBe(7);
    for (const beat of beats) {
      await jump(page, beat.id);
      const paragraph = page.locator(`#${beat.id}`);
      const overlay = paragraph.locator(".fs-effect-clone");
      await expect(overlay).toHaveAttribute("data-text-effect", beat.effect);
      if (beat.effect === "emphasis")
        await expect(overlay.locator(".fs-effect-part")).toHaveText(
          beat.effectTarget!,
        );
      if (beat.effect !== "word-wave") await page.keyboard.press("Escape");
      await expect(overlay).toHaveCount(0);
      await expect(paragraph).toHaveText(beat.text);
    }
  });
}
test("P03 QA-R10 missing Segmenter retains full original text without effects", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(Intl, "Segmenter", {
      value: undefined,
      configurable: true,
    }),
  );
  await page.goto("/read/post-office");
  await jump(page, "mail-s01-b04");
  await expect(page.locator("#mail-s01-b04")).toHaveText(
    "보낸 사람 칸에는 아무 이름도 없었다.",
  );
  await expect(page.locator(".fs-effect-clone")).toHaveCount(0);
});
test("P03 QA-R11 actual broken image URLs in framework-neutral consumer preserve dimensions and all text", async ({
  page,
}) => {
  let failures = 0;
  page.on("response", (response) => {
    if (
      response.url().includes("intentionally-missing") &&
      response.status() === 404
    )
      failures++;
  });
  await page.goto(
    "http://127.0.0.1:6006/iframe.html?id=firstscene-reader--missing-images&viewMode=story",
  );
  await expect(page.locator("[data-beat]")).toHaveCount(36);
  await expect.poll(() => failures).toBeGreaterThan(0);
  await expect(page.locator('img[data-failed="true"]').first()).toHaveAttribute(
    "width",
    "960",
  );
  await expect(page.locator("#mail-s06-b06")).toContainText(
    "기다리는 시간이 생겼지만",
  );
});
test("P03 QA-R11 GSAP chunk failure leaves original paragraph available", async ({
  page,
}) => {
  let aborted = 0;
  await page.route(/\/assets\/text-effect-motion-[^/]+\.js$/, (route) => {
    aborted++;
    return route.abort("failed");
  });
  await page.goto(
    "http://127.0.0.1:6006/iframe.html?id=firstscene-reader--missing-images&viewMode=story",
  );
  await jump(page, "mail-s01-b04");
  await expect.poll(() => aborted).toBeGreaterThan(0);
  await expect(page.locator("#mail-s01-b04")).toHaveText(
    "보낸 사람 칸에는 아무 이름도 없었다.",
  );
  await expect(page.locator(".fs-effect-clone")).toHaveCount(0);
  await expect(page.locator("[data-text-effect-pending]")).toHaveCount(0);
});
test("P03 OS reduced motion changes stop effects immediately and settings keep text readable", async ({
  page,
}) => {
  await page.goto("/read/post-office");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".fs-reader")).toHaveAttribute(
    "data-motion",
    "reduced",
  );
  await jump(page, "mail-s01-b04");
  await expect(page.locator(".fs-effect-clone")).toHaveCount(0);
  await page.getByRole("button", { name: "설정", exact: true }).click();
  await page.getByRole("radio", { name: "일반 읽기", exact: true }).check();
  await expect(page.locator(".fs-reader")).toHaveClass(/fs-reader-plain/);
  await expect(page.locator("[data-beat]")).toHaveCount(36);
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "설정", exact: true }),
  ).toBeFocused();
});

test("P10-T05 reader error fallback releases resources after each failed retry", async ({
  page,
}) => {
  const failures = 3;
  await installLifecycleProbe(page, failures);
  await page.goto("/read/post-office");
  const fallback = page.locator("article.ssr-reading");
  const retry = page.getByRole("button", { name: "다시 시도" });

  await expect(retry).toBeVisible();
  await expect(fallback.locator("[data-beat]")).toHaveCount(36);
  const firstFailure = await lifecycleSnapshot(page);
  expect(firstFailure.failedReaderObservations).toBe(1);
  expect(firstFailure.resizeObservers).toBe(0);

  for (let attempt = 2; attempt <= failures; attempt++) {
    await retry.click();
    await expect
      .poll(() => lifecycleSnapshot(page))
      .toEqual({ ...firstFailure, failedReaderObservations: attempt });
    await expect(fallback.locator("[data-beat]")).toHaveCount(36);
  }

  await expect(fallback.locator("#mail-s02-b01")).toBeVisible();
  await page.getByRole("button", { name: "목차" }).focus();
  await page.keyboard.press("Enter");
  const link = page.getByRole("dialog").getByRole("link").nth(1);
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(fallback.locator("#mail-s02")).toBeFocused();

  await retry.click();
  await expect(page.locator(".fs-reader")).toBeVisible();
  await expect(page.locator(".fs-reader [data-beat]")).toHaveCount(36);
  await expect(fallback).toHaveCount(0);
});

test("shared text effects play seven variants, skip cleanly, and respect reduced motion", async ({
  page,
}) => {
  await page.goto(
    "http://127.0.0.1:6006/iframe.html?id=firstscene-text-effects--preview&viewMode=story",
  );
  const paragraph = page.locator("main p.fs-type-reading");
  const original = await paragraph.innerText();
  const overlay = paragraph.locator(".fs-effect-clone");
  const skip = page.getByRole("button", { name: "즉시 표시", exact: true });

  for (const [name, kind] of [
    ["서서히 나타나기", "reveal"],
    ["타이핑", "typewriter"],
    ["흐림에서 선명하게", "focus"],
    ["핵심 단어 강조", "emphasis"],
    ["가벼운 흔들림", "shake"],
    ["단어 파문", "word-wave"],
    ["문장별 등장", "sentence-reveal"],
  ] as const) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(overlay).toHaveAttribute("data-text-effect", kind);
    await expect(overlay).toHaveAttribute("aria-hidden", "true");
    if (kind === "emphasis")
      await expect(overlay.locator(".fs-effect-part")).toHaveText("작은 빛");
    if (kind === "sentence-reveal")
      await expect(overlay.locator(".fs-effect-part")).toHaveCount(2);
    await skip.focus();
    await page.keyboard.press("Enter");
    await expect(paragraph).toBeFocused();
    await expect(paragraph).toHaveText(original);
    await expect(overlay).toHaveCount(0);
    await expect(skip).toHaveCount(0);
  }

  await page.getByRole("button", { name: "단어 파문" }).click();
  await expect(overlay).toHaveAttribute("data-text-effect", "word-wave");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(overlay).toHaveCount(0);
  await page.getByRole("button", { name: "흐림에서 선명하게" }).click();
  await expect(overlay).toHaveCount(0);
  await expect(paragraph).toHaveText(original);
});
