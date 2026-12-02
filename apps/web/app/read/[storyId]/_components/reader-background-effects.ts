import type { ReaderBackgroundEffect } from "@firstscene/reader-react";

export const readerBackgroundEffects: Readonly<
  Partial<Record<string, ReaderBackgroundEffect>>
> = {
  "tide-station": {
    motif: "contours",
    scenes: {
      "tide-s01": { opacity: 0.13, peak: 0.38 },
      "tide-s02": { opacity: 0.15, peak: 0.6 },
      "tide-s03": { opacity: 0.23, peak: 0.5 },
      "tide-s04": { opacity: 0.37, peak: 0.7 },
      "tide-s05": { opacity: 0.16, peak: 0.36 },
      "tide-s06": { opacity: 0.1, peak: 0.34 },
    },
  },
  "post-office": {
    motif: "folded-light",
    scenes: {
      "mail-s01": { opacity: 0.15, peak: 0.34 },
      "mail-s02": { opacity: 0.34, peak: 0.58 },
      "mail-s03": { opacity: 0.13, peak: 0.51 },
      "mail-s04": { opacity: 0.19, peak: 0.54 },
      "mail-s05": { opacity: 0.27, peak: 0.7 },
      "mail-s06": { opacity: 0.1, peak: 0.44 },
    },
  },
};
