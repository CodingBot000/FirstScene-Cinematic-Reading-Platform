import { useEffect, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import type { ReaderPrefs } from "@firstscene/story-schema";
import { slideScene, type SlideDirection } from "./scene-slide.js";

type MotionOptions = {
  state: { beatId: string; animateScene: boolean };
  preferences: ReaderPrefs;
  sceneId: string;
  reduced: boolean;
  stage: RefObject<HTMLDivElement | null>;
  mobile: boolean;
  slideDirection: SlideDirection | null;
};

export function useReaderMotion({
  state,
  preferences,
  sceneId,
  reduced,
  stage,
  mobile,
  slideDirection,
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
}
