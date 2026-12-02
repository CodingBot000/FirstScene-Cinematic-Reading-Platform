import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { Story, ReaderPrefs } from "@firstscene/story-schema";
import type { ActiveTextEffectPlan } from "@firstscene/reader-core";
import { storyBeats, planTextEffect } from "@firstscene/reader-core";
import { slideScene, type SlideDirection } from "./scene-slide.js";
import { loadTextEffectPlayer } from "./text-effects.js";
import { playedByContent } from "./use-reading-layout.js";

type MotionOptions = {
  story: Story;
  state: { beatId: string; animateScene: boolean };
  preferences: ReaderPrefs;
  sceneId: string;
  effectEligible: boolean;
  reduced: boolean;
  root: RefObject<HTMLDivElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  mobile: boolean;
  slideDirection: SlideDirection | null;
  bootDone: RefObject<boolean>;
};

export function useReaderMotion({
  story,
  state,
  preferences,
  sceneId,
  effectEligible,
  reduced,
  root,
  stage,
  mobile,
  slideDirection,
  bootDone,
}: MotionOptions) {
  const lastScene = useRef(sceneId);
  useLayoutEffect(() => {
    const sceneChanged = lastScene.current !== sceneId;
    lastScene.current = sceneId;
    if (
      !sceneChanged ||
      mobile ||
      !slideDirection ||
      reduced ||
      preferences.mode === "plain"
    )
      return;

    const frame = stage.current;
    const current = frame?.querySelector<HTMLElement>(
      '[data-scene-layer="current"]',
    );
    const previous = frame?.querySelector<HTMLElement>(
      '[data-scene-layer="previous"]',
    );
    const caption = frame?.parentElement?.querySelector<HTMLElement>(
      ".fs-reader-stage-caption",
    );
    if (current && caption)
      return slideScene(current, caption, slideDirection, previous);
  }, [sceneId, slideDirection, reduced, preferences.mode, mobile, stage]);

  useEffect(() => {
    if (
      preferences.mode === "plain" ||
      reduced ||
      !stage.current ||
      !state.animateScene ||
      slideDirection
    )
      return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    import("./motion.js")
      .then((adapter) => {
        if (!disposed && stage.current)
          cleanup = adapter.transitionScene(stage.current, false);
      })
      .catch(() => {});
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [
    sceneId,
    preferences.mode,
    reduced,
    state.animateScene,
    slideDirection,
    stage,
  ]);
  const enabled = preferences.mode === "cinematic" && !reduced;
  const [play, setPlay] = useState<Awaited<
    ReturnType<typeof loadTextEffectPlayer>
  > | null>(null);
  const cues = useRef(
    new Map<
      string,
      {
        paragraph: HTMLElement;
        plan: ActiveTextEffectPlan;
      }
    >(),
  );
  const running = useRef(new Map<string, () => void>());

  useEffect(() => {
    if (!enabled || play || typeof Intl.Segmenter !== "function") return;
    let disposed = false;
    void loadTextEffectPlayer()
      .then((player) => {
        if (!disposed) setPlay(() => player);
      })
      .catch(() => {});
    return () => {
      disposed = true;
    };
  }, [enabled, play]);

  // A valid plan and a loaded player are required before we visually conceal text.
  // Playback cleanup belongs to the reader lifecycle, not the scroll position.
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !enabled || !play) return;
    const prepared = cues.current;
    const active = running.current;
    const seen = playedByContent.get(story.contentHash);
    for (const { beat } of storyBeats(story)) {
      if (beat.effect === "none") continue;
      const paragraph = element.querySelector<HTMLElement>(
        "#" + CSS.escape(beat.id),
      );
      if (!paragraph) continue;
      const plan = planTextEffect(
        beat.text,
        beat.effect,
        { mode: "cinematic", reduced: false },
        beat.effectTarget,
      );
      if (plan.kind === "none") continue;
      prepared.set(beat.id, { paragraph, plan });
      if (!seen?.has(beat.id))
        paragraph.setAttribute("data-text-effect-pending", "");
    }
    return () => {
      for (const stop of active.values()) stop();
      active.clear();
      for (const { paragraph } of prepared.values())
        paragraph.removeAttribute("data-text-effect-pending");
      prepared.clear();
    };
  }, [root, story, enabled, play, preferences.fontSize, preferences.theme]);

  useEffect(() => {
    const id = state.beatId;
    const cue = cues.current.get(id);
    if (!cue || !play || !bootDone.current || !effectEligible) return;
    const played = playedByContent.get(story.contentHash);
    if (!played?.has(id)) {
      const stop = play(cue.paragraph, cue.plan, () =>
        running.current.delete(id),
      );
      if (stop) running.current.set(id, stop);
      played?.add(id);
    }
    cue.paragraph.removeAttribute("data-text-effect-pending");
  }, [
    state.beatId,
    story,
    effectEligible,
    play,
    preferences.fontSize,
    preferences.theme,
    bootDone,
  ]);
}
