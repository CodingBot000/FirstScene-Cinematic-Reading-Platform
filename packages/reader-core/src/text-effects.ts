import type { Effect } from "@firstscene/story-schema";

export type MotionPolicy = {
  mode: "plain" | "cinematic";
  reduced: boolean;
  segmenterAvailable?: boolean;
};

type PlannedSegment = { text: string; animated: boolean };
type Timing = { durationMs: number; translatePx: number };

export type ActiveTextEffectPlan = Timing & {
  kind: Exclude<Effect, "none">;
  graphemes: string[];
  segments: PlannedSegment[];
};
export type EffectPlan =
  ActiveTextEffectPlan | (Timing & { kind: "none"; graphemes: string[] });

const timings = {
  reveal: (length: number) =>
    Math.round(Math.min(700, 300 + length * 12) * 1.3),
  typewriter: (length: number) =>
    Math.round(Math.min(1000, Math.max(200, length * 30)) * 1.3),
  focus: () => 900,
  emphasis: () => 950,
  shake: () => 640,
  "word-wave": () => 1080,
  "sentence-reveal": () => 1250,
} satisfies Record<ActiveTextEffectPlan["kind"], (length: number) => number>;

function splitText(
  text: string,
  effect: ActiveTextEffectPlan["kind"],
  graphemes: string[],
  target: string | undefined,
): PlannedSegment[] {
  if (effect === "reveal" || effect === "typewriter")
    return graphemes.map((text) => ({ text, animated: true }));

  if (effect === "word-wave" || effect === "sentence-reveal") {
    const granularity = effect === "word-wave" ? "word" : "sentence";
    return Array.from(
      new Intl.Segmenter("ko", { granularity }).segment(text),
      ({ segment, isWordLike }) => ({
        text: segment,
        animated:
          granularity === "word" ? Boolean(isWordLike) : !!segment.trim(),
      }),
    );
  }

  if (effect === "emphasis") {
    if (!target || target.trim() !== target) return [];
    const start = text.indexOf(target);
    const end = start + target.length;
    const boundaries = new Set([0]);
    let offset = 0;
    for (const grapheme of graphemes) {
      offset += grapheme.length;
      boundaries.add(offset);
    }
    if (
      start < 0 ||
      start !== text.lastIndexOf(target) ||
      !boundaries.has(start) ||
      !boundaries.has(end)
    )
      return [];

    return [
      { text: text.slice(0, start), animated: false },
      { text: target, animated: true },
      { text: text.slice(end), animated: false },
    ].filter((segment) => segment.text);
  }

  return [{ text, animated: true }];
}

export function planTextEffect(
  text: string,
  effect: Effect,
  policy: MotionPolicy,
  target?: string,
): EffectPlan {
  const none: EffectPlan = {
    kind: "none",
    graphemes: [text],
    durationMs: 0,
    translatePx: 0,
  };
  if (
    effect === "none" ||
    policy.mode === "plain" ||
    policy.reduced ||
    policy.segmenterAvailable === false ||
    typeof Intl.Segmenter !== "function" ||
    !text.trim()
  )
    return none;

  const graphemes = Array.from(
    new Intl.Segmenter("ko", { granularity: "grapheme" }).segment(text),
    ({ segment }) => segment,
  );
  if (graphemes.length > 120) return none;
  const segments = splitText(text, effect, graphemes, target);
  const animated = segments.filter((segment) => segment.animated).length;
  if (animated < (effect === "sentence-reveal" ? 2 : 1)) return none;

  return {
    kind: effect,
    graphemes,
    segments,
    durationMs: timings[effect](graphemes.length),
    translatePx: effect === "reveal" ? 12 : 0,
  };
}
