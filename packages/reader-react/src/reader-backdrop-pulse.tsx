import type { ReactNode, RefObject } from "react";

/** Runs a complete pulse on the browser timeline, independent of the reading position. */
export function playReaderBackdropPulse(layer: HTMLDivElement | null) {
  if (
    !layer ||
    layer.getAnimations().some(({ playState }) => playState === "running")
  )
    return;
  layer.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(6px)", offset: 0.18 },
      { transform: "translateX(-4px)", offset: 0.4 },
      { transform: "translateX(2px)", offset: 0.64 },
      { transform: "translateX(0)" },
    ],
    { duration: 280 },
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
