import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function openStory(page: Page, story: string) {
  await page.addInitScript(() => {
    document.addEventListener("animationstart", (event) => {
      if (!event.animationName.startsWith("fs-illustration-")) return;
      const reader = document.querySelector<HTMLElement>(".fs-reader")!;
      reader.dataset.illustrationStarts = String(
        Number(reader.dataset.illustrationStarts ?? 0) + 1,
      );
    });
  });
  await page.goto(`/read/${story}`);
  await expect(page.locator("[data-reader-ready]")).toHaveAttribute(
    "data-reader-ready",
    "true",
  );
}

async function scrollToBeat(page: Page, id: string) {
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

for (const { story, cues, before, other } of [
  {
    story: "tide-station",
    cues: [
      ["tide-s01-b03", "glint"],
      ["tide-s03-b05", "ripple"],
      ["tide-s04-b02", "ripple"],
      ["tide-s06-b02", "wash"],
    ],
    before: "tide-s01-b02",
    other: "tide-s02-b02",
  },
  {
    story: "post-office",
    cues: [
      ["mail-s01-b06", "glint"],
      ["mail-s02-b02", "fold"],
      ["mail-s05-b02", "wash"],
      ["mail-s06-b01", "glint"],
    ],
    before: "mail-s01-b05",
    other: "mail-s03-b01",
  },
] as const) {
  test(`${story} plays each illustration cue once on the designated passage`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStory(page, story);
    const reader = page.locator(".fs-reader");
    const artwork = page.locator('[data-scene-layer="current"] picture');
    await scrollToBeat(page, before);
    await expect(artwork).not.toHaveAttribute("data-illustration-motion");
    for (const [index, [beat, effect]] of cues.entries()) {
      await scrollToBeat(page, beat);
      await expect(page.locator("#" + beat)).toHaveAttribute(
        "data-effect",
        "none",
      );
      await expect(artwork).toHaveAttribute("data-illustration-effect", effect);
      await expect(reader).toHaveAttribute(
        "data-illustration-starts",
        String(index + 1),
      );
    }

    await scrollToBeat(page, other);
    await expect(artwork).not.toHaveAttribute("data-illustration-motion");
    await scrollToBeat(page, cues[0][0]);
    await expect(artwork).not.toHaveAttribute("data-illustration-motion");
    await expect(reader).toHaveAttribute("data-illustration-starts", "4");
    await expect(page.locator("[data-beat]")).toHaveCount(36);
  });
}

test("inline artwork plays on viewport entry and keeps the reading layout stable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openStory(page, "post-office");
  const artwork = page.locator(
    '[aria-labelledby="mail-s02"] .fs-reader-mobile-image > picture',
  );
  await expect(artwork).not.toHaveAttribute("data-illustration-motion");
  await artwork.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(artwork).toHaveAttribute("data-illustration-effect", "fold");
  await expect(artwork).toHaveAttribute("data-illustration-motion", "play");
  await expect(artwork).toHaveAttribute("aria-hidden", "true");
  expect(await artwork.evaluate((el) => el.getBoundingClientRect().width)).toBe(
    350,
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});

test("reduced motion presents a still effect and plain mode keeps the text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openStory(page, "tide-station");
  await scrollToBeat(page, "tide-s04-b02");
  const artwork = page.locator('[data-scene-layer="current"] picture');
  await expect(artwork).toHaveAttribute("data-illustration-motion", "still");
  expect(
    await artwork.evaluate(
      (el) => getComputedStyle(el, "::after").animationName,
    ),
  ).toBe("none");
  await page.getByRole("button", { name: "설정", exact: true }).click();
  await page.getByRole("radio", { name: "효과 줄이기", exact: true }).check();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(artwork).toHaveAttribute("data-illustration-motion", "still");
  await page.getByRole("radio", { name: "일반 읽기" }).check();
  await expect(page.locator(".fs-reader-plain")).toBeVisible();
  await expect(page.locator("[data-illustration-effect]")).toHaveCount(0);
  await expect(page.locator("#tide-s04-b02")).toContainText(
    "파일을 재생하자 비가 왔다.",
  );
});
