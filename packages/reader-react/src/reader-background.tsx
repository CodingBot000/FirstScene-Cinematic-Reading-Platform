import { useCallback, useRef } from "react";
import type { ReactNode, RefCallback } from "react";
import type { BeatRect } from "@firstscene/reader-core";
import type { ReadingAnchor, Story } from "@firstscene/story-schema";

export type ReaderBackgroundEffect = {
  motif: "contours" | "folded-light";
  pulseOnTextEffect?: boolean;
  /** Scene peak opacity (0–1) and the point in the scene where it peaks (0–1). */
  scenes: Readonly<
    Partial<
      Record<
        string,
        {
          opacity: number;
          peak: number;
          moment?: {
            beatId: string;
            kind:
              "window-light" | "memory-window" | "waterline" | "echo-ripple";
          };
        }
      >
    >
  >;
};

const MIN_OPACITY = 0.045;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function useReaderBackground(
  story: Story,
  effect: ReaderBackgroundEffect | undefined,
) {
  const layer = useRef<HTMLDivElement | null>(null);
  const reader = useRef<HTMLElement | null>(null);
  const seed = useRef<number | undefined>(undefined);
  const attach = useCallback<RefCallback<HTMLDivElement>>((element) => {
    layer.current = element;
    if (!element) {
      const root = reader.current;
      if (root) {
        delete root.dataset.readerMoment;
        root.style.removeProperty("--fs-moment-progress");
        root.style.removeProperty("--fs-moment-power");
      }
      reader.current = null;
      return;
    }

    reader.current = element.parentElement;
    seed.current ??= Math.floor(Math.random() * 0x1000000);
    const offset = (seed.current & 255) / 255;
    const angle = ((seed.current >> 8) & 255) / 255;
    const spacing = (seed.current >> 16) / 255;
    element.style.setProperty("--fs-background-origin", `${42 + offset * 14}%`);
    element.style.setProperty("--fs-background-angle", `${angle * 8 - 4}deg`);
    element.style.setProperty(
      "--fs-background-spacing",
      `${28 + spacing * 8}px`,
    );
  }, []);

  const update = useCallback(
    (anchor: ReadingAnchor, anchorY: number, layout: readonly BeatRect[]) => {
      const element = layer.current;
      if (!element || !effect) return;
      const sceneIndex = story.scenes.findIndex(
        ({ id }) => id === anchor.sceneId,
      );
      const scene = story.scenes[sceneIndex];
      if (!scene) return;
      const next = story.scenes[sceneIndex + 1];
      const start = layout.find(({ id }) => id === scene.beats[0]?.id);
      const end = next
        ? layout.find(({ id }) => id === next.beats[0]?.id)?.top
        : layout.at(-1)?.bottom;
      if (!start || end === undefined || end <= start.top) return;

      const progress = clamp((anchorY - start.top) / (end - start.top));
      const cue = effect.scenes[scene.id];
      const root = reader.current;
      if (root) {
        const moment = cue?.moment;
        const beat = moment && layout.find(({ id }) => id === moment.beatId);
        if (moment && beat) {
          const center = beat.top + (beat.bottom - beat.top) * 0.35;
          const reach = Math.min(360, Math.max(145, (end - start.top) * 0.26));
          const phase = clamp((anchorY - center + reach) / (2 * reach));
          if (phase > 0 && phase < 1) {
            root.dataset.readerMoment = moment.kind;
            root.style.setProperty("--fs-moment-progress", phase.toFixed(4));
            root.style.setProperty(
              "--fs-moment-power",
              Math.sin(phase * Math.PI).toFixed(4),
            );
          } else {
            delete root.dataset.readerMoment;
          }
        } else {
          delete root.dataset.readerMoment;
        }
      }
      const peak = Math.max(0.01, Math.min(0.99, cue?.peak ?? 0.5));
      const distanceToPeak =
        progress <= peak ? progress / peak : (1 - progress) / (1 - peak);
      const opening = distanceToPeak ** 2 * (3 - 2 * distanceToPeak);
      const opacity =
        MIN_OPACITY +
        opening * (clamp(cue?.opacity ?? MIN_OPACITY) - MIN_OPACITY);
      const travel = (sceneIndex + progress) / story.scenes.length;

      element.style.setProperty(
        "--fs-background-opening",
        (opening * opacity).toFixed(4),
      );
      element.style.setProperty("--fs-background-opacity", opacity.toFixed(4));
      element.style.setProperty("--fs-background-travel", travel.toFixed(4));
    },
    [effect, story],
  );

  return { attach, onReadingFrame: effect ? update : undefined };
}

export function ReaderBackground({
  attach,
  motif,
  wrapShape,
}: {
  attach: RefCallback<HTMLDivElement>;
  motif: ReaderBackgroundEffect["motif"];
  wrapShape?: ((shape: ReactNode) => ReactNode) | undefined;
}) {
  const shape = <div className="fs-reader-background-shape" />;
  return (
    <div
      className="fs-reader-background"
      data-background-motif={motif}
      aria-hidden="true"
      ref={attach}
    >
      <div className="fs-reader-background-viewport">
        {wrapShape ? wrapShape(shape) : shape}
      </div>
    </div>
  );
}
