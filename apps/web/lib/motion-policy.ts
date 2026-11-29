import type { ReaderPrefs } from "@firstscene/story-schema";

export const reducedMotionMedia = "(prefers-reduced-motion: reduce)";
export const landingMotionViewport =
  "(min-width: 1024px) and (min-height: 700px) and (pointer: fine)";
export const catalogFlipMedia =
  "(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function allowsLandingMotion(
  matchesViewport: boolean,
  osReduced: boolean,
) {
  return matchesViewport && !osReduced;
}

export function allowsReadingMotion(
  preferences: Pick<ReaderPrefs, "mode" | "reduceMotion">,
  osReduced = false,
) {
  return (
    preferences.mode === "cinematic" && !preferences.reduceMotion && !osReduced
  );
}
