import { expect, it } from "vitest";
import {
  allowsLandingMotion,
  allowsReadingMotion,
  catalogFlipMedia,
  landingMotionViewport,
} from "../../apps/web/lib/motion-policy";

it("applies the reading preferences to reading starts and stamps", () => {
  for (const mode of ["plain", "cinematic"] as const) {
    for (const reduceMotion of [false, true]) {
      for (const osReduced of [false, true])
        expect(allowsReadingMotion({ mode, reduceMotion }, osReduced)).toBe(
          mode === "cinematic" && !reduceMotion && !osReduced,
        );
    }
  }
  expect(allowsReadingMotion({ mode: "cinematic", reduceMotion: false })).toBe(
    true,
  );
});

it("uses the landing viewport and system setting without reading preferences", () => {
  expect(allowsLandingMotion(true, false)).toBe(true);
  expect(allowsLandingMotion(false, false)).toBe(false);
  expect(allowsLandingMotion(true, true)).toBe(false);
  expect(landingMotionViewport).toContain("min-height: 700px");
  expect(catalogFlipMedia).toContain("min-width: 900px");
  expect(catalogFlipMedia).toContain("prefers-reduced-motion: no-preference");
});
