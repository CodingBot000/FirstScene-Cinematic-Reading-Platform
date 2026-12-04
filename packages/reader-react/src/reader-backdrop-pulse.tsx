import type { ReactNode, RefObject } from "react";

/** Runs a complete pulse on the browser timeline, independent of the reading position. */
export function playReaderBackdropPulse(layer: HTMLDivElement | null) {
  if (!layer) return;
  const desktop = window.matchMedia("(width > 1024px)").matches;
  const offsets = desktop ? [6.6, -4.2, 1.8] : [3.6, -2.4, 1.2];
  layer.animate(
    [
      { "--fs-reader-shake-x": "0px" },
      { "--fs-reader-shake-x": `${offsets[0]}px`, offset: 0.18 },
      { "--fs-reader-shake-x": `${offsets[1]}px`, offset: 0.4 },
      { "--fs-reader-shake-x": `${offsets[2]}px`, offset: 0.64 },
      { "--fs-reader-shake-x": "0px" },
    ],
    { duration: desktop ? 1360 : 1120, composite: "add" },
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
