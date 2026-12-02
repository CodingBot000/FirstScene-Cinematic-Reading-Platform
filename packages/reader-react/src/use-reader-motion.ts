import { useEffect, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import type { Story, ReaderPrefs } from "@firstscene/story-schema";
import { storyBeats, planTextEffect } from "@firstscene/reader-core";
import { slideScene, type SlideDirection } from "./scene-slide.js";
import { playTextEffect } from "./text-effects.js";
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
  useEffect(() => {
    const beat = storyBeats(story).find(
      (entry) => entry.beat.id === state.beatId,
    )?.beat;
    if (!beat || !bootDone.current || !effectEligible) return;
    const played = playedByContent.get(story.contentHash);
    if (played?.has(beat.id)) return;
    const plan = planTextEffect(
      beat.text,
      beat.effect,
      { mode: preferences.mode, reduced },
      beat.effectTarget,
    );
    if (plan.kind === "none") return;

    const paragraph = root.current?.querySelector<HTMLElement>(
      "#" + CSS.escape(beat.id),
    );
    if (!paragraph) return;
    played?.add(beat.id);
    return playTextEffect(paragraph, plan);
  }, [
    state.beatId,
    story,
    preferences.mode,
    effectEligible,
    preferences.fontSize,
    preferences.theme,
    reduced,
    root,
    bootDone,
  ]);
}
