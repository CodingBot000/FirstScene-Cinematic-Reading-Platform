import { expect, test } from "@playwright/test";

test("landing wordmark enters once and moves briefly every five seconds", async ({
  page,
}) => {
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

  await page.clock.fastForward(3_650);
  await expect(first).toHaveCSS("transform", "none");
  await page.clock.runFor(225);
  await expect(first).not.toHaveCSS("transform", "none");
  await expect(first).toHaveCSS("opacity", "1");
  await page.clock.runFor(850);
  await expect(first).toHaveCSS("transform", "none");

  await page.clock.fastForward(3_900);
  await expect(first).toHaveCSS("transform", "none");
  await page.clock.runFor(250);
  await expect(first).not.toHaveCSS("transform", "none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(first).toHaveCSS("transform", "none");
  await page.clock.fastForward(5_125);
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
