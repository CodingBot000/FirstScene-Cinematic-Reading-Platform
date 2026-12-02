import type { IllustrationEffect } from "@firstscene/reader-react";

// Art direction belongs to the FirstScene originals, indexed by scene.
export const illustrationEffects: Readonly<
  Partial<Record<string, IllustrationEffect>>
> = {
  "tide-s01": {
    beatId: "tide-s01-b03",
    kind: "glint",
    tone: "cool",
    area: [49, 80, 57, 13],
  },
  "tide-s03": {
    beatId: "tide-s03-b05",
    kind: "ripple",
    tone: "cool",
    area: [50, 77, 55, 24],
  },
  "tide-s04": {
    beatId: "tide-s04-b02",
    kind: "ripple",
    tone: "cool",
    area: [50, 49, 19, 19],
  },
  "tide-s06": {
    beatId: "tide-s06-b02",
    kind: "wash",
    tone: "warm",
    area: [34, 40, 24, 25],
  },
  "mail-s01": {
    beatId: "mail-s01-b06",
    kind: "glint",
    tone: "warm",
    area: [52, 73, 31, 19],
  },
  "mail-s02": {
    beatId: "mail-s02-b01",
    kind: "fold",
    tone: "warm",
    area: [44, 69, 42, 22],
  },
  "mail-s05": {
    beatId: "mail-s05-b02",
    kind: "wash",
    tone: "warm",
    area: [89, 38, 55, 58],
  },
  "mail-s06": {
    beatId: "mail-s06-b01",
    kind: "glint",
    tone: "warm",
    area: [64, 55, 54, 15],
  },
};
