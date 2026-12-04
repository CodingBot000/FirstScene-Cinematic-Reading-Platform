import type { ReaderBackgroundEffect } from "@firstscene/reader-react";

export const readerBackgroundEffects: Readonly<
  Partial<Record<string, ReaderBackgroundEffect>>
> = {
  "tide-station": {
    motif: "contours",
    pulseOnTextEffect: true,
    scenes: {
      "tide-s01": {
        opacity: 0.13,
        peak: 0.38,
        moment: { beatId: "tide-s01-b03", kind: "waterline" },
      },
      "tide-s02": { opacity: 0.15, peak: 0.6 },
      "tide-s03": {
        opacity: 0.23,
        peak: 0.5,
        moment: { beatId: "tide-s03-b04", kind: "echo-ripple" },
      },
      "tide-s04": { opacity: 0.37, peak: 0.7 },
      "tide-s05": { opacity: 0.16, peak: 0.36 },
      "tide-s06": { opacity: 0.1, peak: 0.34 },
    },
  },
  "post-office": {
    motif: "folded-light",
    pulseOnTextEffect: true,
    scenes: {
      "mail-s01": {
        opacity: 0.15,
        peak: 0.34,
        moment: { beatId: "mail-s01-b02", kind: "window-light" },
      },
      "mail-s02": {
        opacity: 0.34,
        peak: 0.58,
        moment: { beatId: "mail-s02-b01", kind: "memory-window" },
      },
      "mail-s03": { opacity: 0.13, peak: 0.51 },
      "mail-s04": { opacity: 0.19, peak: 0.54 },
      "mail-s05": { opacity: 0.27, peak: 0.7 },
      "mail-s06": { opacity: 0.1, peak: 0.44 },
    },
  },
};
