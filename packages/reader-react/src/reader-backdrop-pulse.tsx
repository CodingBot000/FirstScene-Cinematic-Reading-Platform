import type { ReactNode, RefObject } from "react";

/** Runs a complete pulse on the browser timeline, independent of the reading position. */
export function playReaderBackdropPulse(layer: HTMLDivElement | null) {
  if (
    !layer ||
    layer.getAnimations().some(({ playState }) => playState === "running")
  )
    return;
  const desktop = window.matchMedia("(width > 1024px)").matches;
  const offsets = desktop ? [11, -7, 3] : [6, -4, 2];
  layer.animate(
    [
      { transform: "translateX(0)" },
      { transform: `translateX(${offsets[0]}px)`, offset: 0.18 },
      { transform: `translateX(${offsets[1]}px)`, offset: 0.4 },
      { transform: `translateX(${offsets[2]}px)`, offset: 0.64 },
      { transform: "translateX(0)" },
    ],
    { duration: desktop ? 340 : 280 },
  );
}

export function ReaderBackdropPulse({
  layer,
  children,
}: {
  layer: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <div ref={layer} className="fs-reader-backdrop-pulse">
      {children}
    </div>
  );
}
