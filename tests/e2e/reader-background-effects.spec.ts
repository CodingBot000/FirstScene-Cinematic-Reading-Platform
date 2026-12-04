import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const motifs = [
  ["tide-station", "contours", "tide-s04-b03"],
  ["post-office", "folded-light", "mail-s02-b03"],
] as const;

for (const [story, beatId, nextBeat] of [
  ["tide-station", "tide-s03-b04", "tide-s04-b01"],
  ["post-office", "mail-s01-b04", "mail-s02-b01"],
] as const) {
  test(`${story} text starts a timed backdrop shake`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(`/read/${story}`);
    await expect(page.locator('[data-reader-ready="true"]')).toBeVisible();
    const pulse = page.locator(".fs-reader-backdrop-pulse");
    const observation = await pulse.evaluate(
      async (element, { beatId, nextBeat }) => {
        const echo = document.getElementById(beatId)!;
        const nextScene = document.getElementById(nextBeat)!;
        const top = (target: HTMLElement) =>
          scrollY + target.getBoundingClientRect().top;
        const target = top(nextScene);
        const frame = () => new Promise<number>(requestAnimationFrame);
        scrollTo(0, top(echo) - innerHeight * 0.55);
        let animation: Animation | undefined;
        for (let i = 0; i < 120 && !animation; i++) {
          await frame();
          if (echo.querySelector(".fs-effect-clone"))
            animation = element.getAnimations().at(-1);
        }
        if (!animation) return null;
        const textWasPlaying = !!echo.querySelector(".fs-effect-clone");
        const frames = (animation.effect as KeyframeEffect).getKeyframes();
        const positionOnly =
          frames.some(
            (frame) =>
              frame["--fs-reader-shake-x"] ===
              (innerWidth > 1024 ? "6.6px" : "3.6px"),
          ) && frames.every((frame) => !("opacity" in frame));
        const behindContent = !!element.closest(
          ".fs-reader-background-viewport",
        );
        scrollTo(0, target);
        await frame();
        const stillRunning = element.getAnimations().includes(animation);
        const max = innerWidth > 1024 ? 6.6 : 3.6;
        const samples: number[] = [];
        while (animation.playState === "running") {
          await frame();
          samples.push(new DOMMatrix(getComputedStyle(element).transform).m41);
        }
        await animation.finished;
        return {
          textWasPlaying,
          stillRunning,
          state: animation.playState,
          positionOnly,
          behindContent,
          moved: samples.some((position) => Math.abs(position) > 0.5),
          capped: samples.every((position) => Math.abs(position) <= max + 0.01),
          duration: animation.effect?.getTiming().duration,
        };
      },
      { beatId, nextBeat },
    );
    expect(observation).toEqual({
      textWasPlaying: true,
      stillRunning: true,
      state: "finished",
      positionOnly: true,
      behindContent: true,
      moved: true,
      capped: true,
      duration: page.viewportSize()!.width > 1024 ? 1360 : 1120,
    });
    await expect(page.locator(".fs-reader")).toHaveAttribute(
      "data-active-scene",
      nextBeat.slice(0, -4),
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(pulse).toHaveCount(0);
  });
}

async function scrollToPassage(page: Page, id: string, offset: number) {
  return page.locator("#" + id).evaluate((element, offset) => {
    const top =
      scrollY + element.getBoundingClientRect().top - innerHeight * 0.42;
    scrollTo({ top: top + offset, behavior: "instant" });
    return scrollY;
  }, offset);
}

for (const [story, motif, passage] of motifs) {
  test(`${story} tracks the scroll position with reversible background geometry`, async ({
    page,
  }) => {
    await page.goto(`/read/${story}`);
    await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
      "data-reader-ready",
      "true",
    );
    const layer = page.locator("[data-background-motif]");
    const shape = layer.locator(".fs-reader-background-shape");
    const geometry = () =>
      shape.evaluate((element) => getComputedStyle(element).transform);
    await expect(layer).toHaveAttribute("data-background-motif", motif);
    await expect(layer).toHaveAttribute("aria-hidden", "true");
    await expect(layer).toHaveCSS("pointer-events", "none");
    if (motif === "folded-light") {
      await expect(shape).toHaveCSS("clip-path", "none");
      await expect(shape).toHaveCSS("background-image", /^radial-gradient/);
    }
    const seedOrigin = await layer.evaluate((element) =>
      element.style.getPropertyValue("--fs-background-origin"),
    );
    expect(seedOrigin).toMatch(/%$/);

    const reader = page.locator(".fs-reader");
    const initialMoodColor = await reader.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );
    const start = await geometry();
    const at = await scrollToPassage(page, passage, 3);
    await expect(page.locator(".fs-reader")).toHaveAttribute(
      "data-active-beat",
      passage,
    );
    await expect.poll(geometry).not.toBe(start);
    await expect(reader).not.toHaveCSS("background-color", initialMoodColor);
    const first = await geometry();
    expect(first).toMatch(/^matrix/);

    const ahead = await scrollToPassage(page, passage, 33);
    expect(ahead).toBeGreaterThan(at);
    await expect.poll(geometry).not.toBe(first);
    await scrollToPassage(page, passage, 3);
    await expect.poll(geometry).toBe(first);

    // A continuous animation would drift while the reader holds position.
    await expect
      .poll(async () => {
        await page.evaluate(
          () =>
            new Promise<void>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()),
              ),
            ),
        );
        return geometry();
      })
      .toBe(first);
    await expect(layer).toHaveCSS("--fs-background-origin", seedOrigin);
    await expect(page.locator(".fs-reader-main")).not.toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
    const horizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    expect(horizontalOverflow).toBe(false);
    await expect(page.locator("[data-beat]")).toHaveCount(36);
  });
}

test("OS motion, reader motion and plain mode remove the overlay", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/read/tide-station");
  const layer = page.locator("[data-background-motif]");
  await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
  await expect(layer).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(layer).toBeVisible();
  await scrollToPassage(page, "tide-s04-b03", 3);
  const origin = await layer.evaluate((element) =>
    element.style.getPropertyValue("--fs-background-origin"),
  );
  await page.getByRole("button", { name: "설정", exact: true }).click();
  await page.getByRole("radio", { name: "효과 줄이기", exact: true }).check();
  await expect(layer).toHaveCount(0);
  await expect(page.locator(".fs-reader-backdrop-pulse")).toHaveCount(0);
  await page.getByRole("radio", { name: "기본 효과", exact: true }).check();
  await expect(layer).toBeVisible();
  await expect(layer).toHaveCSS("--fs-background-origin", origin);
  await expect(layer.locator(".fs-reader-background-shape")).not.toHaveCSS(
    "transform",
    "none",
  );
  await page.getByRole("radio", { name: "일반 읽기", exact: true }).check();
  await expect(layer).toHaveCount(0);
  await expect(page.locator(".fs-reader-plain")).toBeVisible();
  await expect(page.locator("[data-beat]")).toHaveCount(36);
});

for (const [story, firstBeat, firstMoment, laterBeat, laterMoment] of [
  [
    "post-office",
    "mail-s01-b02",
    "window-light",
    "mail-s02-b01",
    "memory-window",
  ],
  ["tide-station", "tide-s01-b03", "waterline", "tide-s03-b04", "echo-ripple"],
] as const) {
  test(`${story} plays both visual moments and follows reverse reading`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(`/read/${story}`);
    await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
      "data-reader-ready",
      "true",
    );
    const reader = page.locator(".fs-reader");
    const edges = reader.locator(".fs-reader-moment-edges");

    await scrollToPassage(page, firstBeat, 24);
    await expect(reader).toHaveAttribute("data-reader-moment", firstMoment);
    await expect(edges).toHaveAttribute("aria-hidden", "true");
    await expect(edges).toHaveCSS("pointer-events", "none");
    if (firstMoment === "window-light") {
      const glow = reader.locator(".fs-reader-moment-art:visible");
      await expect(edges).toHaveCSS("visibility", "hidden");
      await expect(glow).toHaveCSS("mix-blend-mode", "screen");
      await expect(glow).not.toHaveCSS("opacity", "0");
      const activePower = await reader.evaluate((element) =>
        Number(element.style.getPropertyValue("--fs-moment-power")),
      );
      await scrollToPassage(page, "mail-s01-b05", 22);
      await expect(reader).not.toHaveAttribute(
        "data-reader-moment",
        "window-light",
      );
      await expect(glow).toHaveCSS("opacity", "0");
      expect(activePower).toBeGreaterThan(0);
    } else {
      await expect(edges).not.toHaveCSS("opacity", "0");
    }

    await scrollToPassage(page, laterBeat, 22);
    await expect(reader).toHaveAttribute("data-reader-moment", laterMoment);
    await expect(page.locator("#" + laterBeat)).toBeInViewport();
    const progress = await reader.evaluate((el) =>
      el.style.getPropertyValue("--fs-moment-progress"),
    );
    await scrollToPassage(page, laterBeat, 45);
    await expect(reader).not.toHaveCSS("--fs-moment-progress", progress);
    await scrollToPassage(page, laterBeat, 22);
    await expect(reader).toHaveCSS("--fs-moment-progress", progress);

    await scrollToPassage(page, firstBeat, 24);
    await expect(reader).toHaveAttribute("data-reader-moment", firstMoment);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(reader).not.toHaveAttribute("data-reader-moment");
    await expect(edges).toHaveCount(0);
    await expect(page.locator("[data-beat]")).toHaveCount(36);
  });
}
