import type { RefObject } from "react";

/** Runs a complete pulse on the browser timeline, independent of the reading position. */
export function playReaderBackdropPulse(layer: HTMLDivElement | null) {
  if (
    !layer ||
    layer.getAnimations().some(({ playState }) => playState === "running")
  )
    return;
  layer.animate(
    [
      { opacity: 0, transform: "translateX(0)" },
      { opacity: 0.85, transform: "translateX(3px)", offset: 0.19 },
      { opacity: 0.62, transform: "translateX(-2px)", offset: 0.39 },
      { opacity: 0.32, transform: "translateX(1px)", offset: 0.62 },
      { opacity: 0, transform: "translateX(0)" },
    ],
    { duration: 250, easing: "ease-out" },
  );
}

export function ReaderBackdropPulse({
  layer,
}: {
  layer: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={layer} className="fs-reader-backdrop-pulse" aria-hidden="true" />
  );
}
