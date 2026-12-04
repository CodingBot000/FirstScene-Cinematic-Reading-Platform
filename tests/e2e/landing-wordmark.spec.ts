import { expect, test } from "@playwright/test";

test("landing wordmark enters once and moves briefly every thirty seconds", async ({
  page,
}) => {
  const pulseInterval = 30_000;
  const start = Date.now();
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start + 1_000);
  await page.goto("/");

  const header = page.getByRole("banner");
  const wordmark = header.getByRole("link", {
    name: "FirstScene",
    exact: true,
  });
  const letters = wordmark.locator("[data-wordmark-letter]");
  const first = letters.first();
  await expect(wordmark).toHaveAttribute("href", "/");
  await expect(letters).toHaveCount(10);
  await expect
    .poll(async () => {
      await page.clock.runFor(16);
      return first.evaluate((letter) =>
        Number(getComputedStyle(letter).opacity),
      );
    })
    .toBeLessThan(0.95);

  await page.clock.runFor(1_250);
  await expect(first).toHaveCSS("opacity", "1");
  await expect(first).toHaveCSS("transform", "none");

  await page.clock.fastForward(pulseInterval - 1_350);
  await expect(first).toHaveCSS("transform", "none");
  const beforeFirstPulse = await page.evaluate(() => Date.now());
  await page.clock.runFor(180);
  await expect(first).not.toHaveCSS("transform", "none");
  await expect(first).toHaveCSS("opacity", "1");
  const second = letters.nth(1);
  await expect(second).toHaveCSS("transform", "none");

  let [firstLift = 0, secondLift = 0] = [0, 0];
  for (let frame = 0; frame < 24 && secondLift <= 0.001; frame++) {
    await page.clock.runFor(8);
    [firstLift = 0, secondLift = 0] = await letters.evaluateAll((glyphs) =>
      glyphs.slice(0, 2).map((glyph) => {
        const y = new DOMMatrixReadOnly(getComputedStyle(glyph).transform).m42;
        return -y / (glyph.getBoundingClientRect().height * 0.08);
      }),
    );
  }
  expect(secondLift).toBeGreaterThan(0.001);
  // Remove the elapsed part of the second letter's first frame to estimate the
  // first letter's return distance at the instant the second began.
  const inverseSine = (distance: number) =>
    Math.acos(1 - 2 * distance) / Math.PI;
  const returnTimeAtSecondStart =
    inverseSine(1 - firstLift) - inverseSine(secondLift);
  const returnDistanceAtSecondStart =
    (1 - Math.cos(Math.PI * returnTimeAtSecondStart)) / 2;
  expect(returnDistanceAtSecondStart).toBeGreaterThan(0.57);
  expect(returnDistanceAtSecondStart).toBeLessThan(0.63);
  await expect(letters.nth(2)).toHaveCSS("transform", "none");

  await page.clock.runFor(2_600);
  await expect(first).toHaveCSS("transform", "none");
  await expect(wordmark.locator(".wordmark-dot")).toHaveCSS(
    "transform",
    "none",
  );

  const afterFirstPulse = await page.evaluate(() => Date.now());
  await page.clock.fastForward(
    beforeFirstPulse + pulseInterval - afterFirstPulse,
  );
  await expect(first).toHaveCSS("transform", "none");
  await page.clock.runFor(250);
  await expect(first).not.toHaveCSS("transform", "none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(first).toHaveCSS("transform", "none");
  await page.clock.fastForward(pulseInterval + 125);
  await expect(first).toHaveCSS("transform", "none");
});

test("navigation uses the static wordmark elsewhere and opens a readable landing with scripts disabled", async ({
  browser,
  baseURL,
  viewport,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport,
    javaScriptEnabled: false,
  });
  try {
    const page = await context.newPage();
    await page.goto("/discover");
    const wordmark = page
      .getByRole("banner")
      .getByRole("link", { name: "FirstScene", exact: true });
    await expect(wordmark).toHaveText("FirstScene.");
    await expect(wordmark.locator("[data-wordmark-letter]")).toHaveCount(0);

    await wordmark.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/");
    await expect(wordmark).toHaveText("FirstScene.");
    await expect(wordmark.locator("[data-wordmark-letter]").first()).toHaveCSS(
      "transform",
      "none",
    );
  } finally {
    await context.close();
  }
});
