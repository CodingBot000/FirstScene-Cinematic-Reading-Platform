import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { RefObject } from "react";
import { planTextEffect, storyBeats } from "@firstscene/reader-core";
import type { ActiveTextEffectPlan, BeatRect } from "@firstscene/reader-core";
import type { ReaderPrefs, Story } from "@firstscene/story-schema";
import { loadTextEffectPlayer } from "./text-effects.js";
import { playedByContent } from "./use-reading-layout.js";

type Player = Awaited<ReturnType<typeof loadTextEffectPlayer>>;
type Cue = { paragraph: HTMLElement; plan: ActiveTextEffectPlan };

const playerLoadDeadlineMs = 3000;
const textEffectTriggerRatio = 0.6;

export function useReaderTextEffects(
  root: RefObject<HTMLDivElement | null>,
  story: Story,
  preferences: ReaderPrefs,
  reduced: boolean,
) {
  const enabled =
    preferences.mode === "cinematic" &&
    !reduced &&
    typeof Intl.Segmenter === "function" &&
    story.scenes.some(({ beats }) =>
      beats.some(({ effect }) => effect !== "none"),
    );
  const [player, setPlayer] = useState<Player | "unavailable" | null>(null);
  const prepared = enabled && player !== "unavailable";
  const cues = useRef(new Map<string, Cue>());
  const running = useRef(new Map<string, () => void>());
  const skipOwner = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!enabled || player) return;
    let disposed = false;
    const fail = () => {
      if (disposed) return;
      disposed = true;
      setPlayer("unavailable");
    };
    const timeout = window.setTimeout(fail, playerLoadDeadlineMs);
    void loadTextEffectPlayer()
      .then((loaded) => {
        if (!disposed) setPlayer(() => loaded);
      })
      .catch(fail);
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
    };
  }, [enabled, player]);

  useLayoutEffect(() => {
    const element = root.current;
    if (!prepared || !element) return;
    const pending = cues.current;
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
      pending.set(beat.id, { paragraph, plan });
      if (!seen?.has(beat.id))
        paragraph.setAttribute("data-text-effect-pending", "");
    }

    return () => {
      for (const stop of active.values()) stop();
      active.clear();
      for (const { paragraph } of pending.values())
        paragraph.removeAttribute("data-text-effect-pending");
      pending.clear();
      skipOwner.current?.removeAttribute("data-text-effect-active");
      skipOwner.current = null;
    };
  }, [root, story, prepared, preferences.fontSize, preferences.theme]);

  const onTextFrame = useCallback(
    (layout: readonly BeatRect[]) => {
      const seen = playedByContent.get(story.contentHash);
      if (!seen) return;
      const viewportTop = scrollY;
      const triggerY = viewportTop + innerHeight * textEffectTriggerRatio;
      let nextSkip: HTMLElement | null = null;

      // A fast frame may land past the paragraph's active beat while its text
      // is still on screen. Use its visible position, not the active beat ID.
      for (const { id, top, bottom } of layout) {
        if (top > triggerY || bottom <= viewportTop) continue;
        const cue = cues.current.get(id);
        if (!cue) continue;
        const { paragraph, plan } = cue;
        if (!seen.has(id)) {
          if (typeof player !== "function") continue;
          const stop = player(paragraph, plan, () => {
            running.current.delete(id);
            if (skipOwner.current === paragraph) {
              paragraph.removeAttribute("data-text-effect-active");
              skipOwner.current = null;
            }
          });
          if (stop) running.current.set(id, stop);
          seen.add(id);
        }
        paragraph.removeAttribute("data-text-effect-pending");
        if (running.current.has(id)) nextSkip = paragraph;
      }

      if (nextSkip !== skipOwner.current) {
        skipOwner.current?.removeAttribute("data-text-effect-active");
        nextSkip?.setAttribute("data-text-effect-active", "");
        skipOwner.current = nextSkip;
      }
    },
    [player, story.contentHash],
  );

  return prepared ? onTextFrame : undefined;
}
