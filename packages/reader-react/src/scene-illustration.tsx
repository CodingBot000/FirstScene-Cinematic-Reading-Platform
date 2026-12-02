import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { ResponsiveAsset } from "@firstscene/ui/images";
import type { AssetProps } from "@firstscene/ui/images";

export type IllustrationEffect = {
  beatId: string;
  kind: "glint" | "ripple" | "fold" | "wash";
  tone: "cool" | "warm";
  /** Center and bounds as percentages of the original illustration. */
  area: readonly [x: number, y: number, width: number, height: number];
};

export function SceneIllustration({
  asset,
  effect,
  enabled,
  mobile = false,
  nearby = true,
  reduced,
  played,
}: {
  asset: AssetProps;
  effect: IllustrationEffect | undefined;
  enabled: boolean;
  mobile?: boolean;
  nearby?: boolean;
  reduced: boolean;
  played: RefObject<Set<string>>;
}) {
  const frame = useRef<HTMLPictureElement>(null);
  const [visited, setVisited] = useState(false);
  useEffect(() => {
    const picture = frame.current;
    const playedBeats = played.current;
    if (!picture || !enabled) return;
    if (effect) {
      const [x, y, width, height] = effect.area;
      picture.style.setProperty("--fs-art-x", x + "%");
      picture.style.setProperty("--fs-art-y", y + "%");
      picture.style.setProperty("--fs-art-width", width + "%");
      picture.style.setProperty("--fs-art-height", height + "%");
    }

    let visible = !mobile;
    let disposed = false;
    let waiting = false;
    let observer: IntersectionObserver | undefined;

    const show = () => {
      const image = picture.querySelector("img");
      if (
        !effect ||
        disposed ||
        !visible ||
        waiting ||
        !image?.complete ||
        !image.naturalWidth ||
        picture.dataset.illustrationEffect
      )
        return;

      if (!reduced) {
        if (playedBeats.has(effect.beatId)) return;
        const movingLayer = picture.closest('[data-scene-layer="current"]');
        const transitions = [
          ...(picture.getAnimations?.() ?? []),
          ...(movingLayer?.getAnimations?.() ?? []),
        ].filter(
          ({ playState }) => playState !== "finished" && playState !== "idle",
        );
        if (transitions.length) {
          waiting = true;
          void Promise.allSettled(
            transitions.map(({ finished }) => finished),
          ).then(() => {
            waiting = false;
            show();
          });
          return;
        }
        playedBeats.add(effect.beatId);
      }

      observer?.disconnect();
      if (!reduced) picture.dataset.illustrationRunning = "";
      picture.dataset.illustrationTone = effect.tone;
      picture.dataset.illustrationMotion = reduced ? "still" : "play";
      picture.dataset.illustrationEffect = effect.kind;
    };

    const finish = (event: AnimationEvent) => {
      if (event.animationName.startsWith("fs-illustration-"))
        delete picture.dataset.illustrationRunning;
    };
    picture.addEventListener("load", show, true);
    picture.addEventListener("animationend", finish);
    picture.addEventListener("animationcancel", finish);
    if (mobile) {
      if (typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(
          ([entry]) => {
            visible = (entry?.intersectionRatio ?? 0) >= 0.55;
            if (visible) setVisited(true);
            show();
          },
          { rootMargin: "-72px 0px 0px 0px", threshold: 0.55 },
        );
        observer.observe(picture);
      }
    } else {
      show();
    }

    return () => {
      disposed = true;
      observer?.disconnect();
      picture.removeEventListener("load", show, true);
      picture.removeEventListener("animationend", finish);
      picture.removeEventListener("animationcancel", finish);
      delete picture.dataset.illustrationRunning;
      delete picture.dataset.illustrationEffect;
      delete picture.dataset.illustrationTone;
      delete picture.dataset.illustrationMotion;
    };
  }, [effect, enabled, mobile, reduced, played]);

  return (
    <ResponsiveAsset
      {...asset}
      variants={mobile && !nearby && !visited ? [] : asset.variants}
      pictureRef={frame}
    />
  );
}
