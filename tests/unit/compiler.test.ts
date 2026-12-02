import { it, expect, describe } from "vitest";
import { readFileSync } from "node:fs";
import {
  compileStory,
  verifyStory,
  contentHash,
} from "@firstscene/content-compiler";
import type { Effect, Story } from "@firstscene/story-schema";
const assets = JSON.parse(
  readFileSync("content/asset-plan.json", "utf8"),
).assets;
const source = readFileSync("content/stories/post-office/story.md", "utf8");
const first = "바다가 보이는 언덕의 우체국은 일몰 뒤에만 문을 열었다.";
describe("P02 canonical safe compiler", () => {
  it("matches the full fixture rather than only counts", () => {
    expect(compileStory(source, assets)).toEqual(
      JSON.parse(readFileSync("examples/compiled/post-office.json", "utf8")),
    );
  });
  it("normalizes BOM, CRLF and decomposed Unicode deterministically", () => {
    expect(
      compileStory(
        "\uFEFF" + source.normalize("NFD").replaceAll("\n", "\r\n"),
        assets,
      ).contentHash,
    ).toBe(compileStory(source, assets).contentHash);
  });
  it.each([
    "<script>alert(1)</script>",
    "[링크](javascript:alert(1))",
    "![이미지](x.png)",
    "`code`",
    "**숨은 강조**",
    ":unknown[x]",
  ])("rejects unsupported inline AST %s", (value) => {
    expect(() =>
      compileStory(source.replace(first, value), assets, "bad.md"),
    ).toThrow(/bad.md:\d+:\d+/);
  });
  it.each([
    "title: &ref 빛을 접어 보내는 우체국",
    "title: !!str 빛을 접어 보내는 우체국",
    "title: 빛을 접어 보내는 우체국\ntitle: 중복",
  ])("rejects unsafe YAML %s", (header) => {
    expect(() =>
      compileStory(
        source.replace("title: 빛을 접어 보내는 우체국", header),
        assets,
      ),
    ).toThrow(/YAML/);
  });
  it("rejects unknown, duplicate attributes and implicit EOF closing", () => {
    expect(() =>
      compileStory(
        source.replace(":::beat{id=", ':::beat{extra="x" id='),
        assets,
      ),
    ).toThrow(/ATTRIBUTE/);
    expect(() =>
      compileStory(
        source.replace(":::beat{id=", ':::beat{id="extra" id='),
        assets,
      ),
    ).toThrow(/ATTRIBUTE/);
    expect(() => compileStory(source.trimEnd().slice(0, -4), assets)).toThrow(
      /CLOSE/,
    );
  });
  it("applies mood overrides to only their own beat", () => {
    const story = compileStory(source, assets);
    expect(story.scenes[0]?.beats[3]?.mood).toBe("tension");
    expect(story.scenes[0]?.beats[4]?.mood).toBe("calm");
  });
  it("rejects hash tampering independently of shape", () => {
    const story = compileStory(source, assets);
    story.scenes[0]!.beats[0]!.text += " 수정";
    expect(() => verifyStory(story, assets)).toThrow(/HASH/);
    expect(contentHash(story)).not.toBe(story.contentHash);
  });
  it("accepts eight emphasis beats and rejects a ninth even when every emphasized sentence is short", () => {
    const story = compileStory(source, assets);
    expect(
      story.scenes
        .flatMap((scene) => scene.beats)
        .filter((beat) => beat.effect !== "none"),
    ).toHaveLength(8);
    const ninth = source
      .replace(
        'id="mail-s01-b01" kind="narration"',
        'id="mail-s01-b01" kind="narration" effect="reveal"',
      )
      .replace(story.scenes[0]!.beats[0]!.text, "빛이 도착했다.");
    expect(() => compileStory(ninth, assets)).toThrow(/EFFECT_COUNT/);
  });
  it.each([
    {
      id: "post-office",
      firstHash:
        "f60bc06871513809ccb302d950cf98faf59ec7f3a671a5f2c1b0fc2756648d65",
      expandedHash:
        "70561a6a020083d4dcc4fe271619893d94a5d65c4c4da85916c4cb6aae67ccdd",
      firstEffects: {
        "mail-s01-b04": "reveal",
        "mail-s03-b04": "reveal",
        "mail-s04-b04": "typewriter",
        "mail-s06-b04": "reveal",
      },
      addedEffects: {
        "mail-s02-b03": "typewriter",
        "mail-s03-b02": "reveal",
        "mail-s05-b01": "reveal",
        "mail-s06-b03": "typewriter",
      },
    },
    {
      id: "tide-station",
      firstHash:
        "cabf9b98c0def39935378bea4dd467b34c93bf73b17796e6d9a68475c0b04e62",
      expandedHash:
        "161073320d3c32c85c558ed961c1a4cbd72f086e96013493544c3754d5e6401b",
      firstEffects: {
        "tide-s01-b04": "reveal",
        "tide-s03-b04": "reveal",
        "tide-s04-b04": "typewriter",
        "tide-s06-b04": "reveal",
      },
      addedEffects: {
        "tide-s01-b02": "typewriter",
        "tide-s02-b04": "typewriter",
        "tide-s05-b04": "reveal",
        "tide-s06-b05": "reveal",
      },
    },
  ] satisfies {
    id: string;
    firstHash: string;
    expandedHash: string;
    firstEffects: Record<string, Effect>;
    addedEffects: Record<string, Effect>;
  }[])(
    "retains text and reading anchors from both earlier releases of $id",
    ({ id, firstHash, expandedHash, firstEffects, addedEffects }) => {
      const story = JSON.parse(
        readFileSync(`content/generated/stories/${id}.json`, "utf8"),
      ) as Story;
      const beats = story.scenes.flatMap((scene) => scene.beats);
      const currentEffects = beats
        .filter((beat) => beat.effect !== "none")
        .map((beat) => beat.effect);
      expect(currentEffects).toHaveLength(8);
      expect(new Set(currentEffects).size).toBe(7);

      const oldReleases: [string, Record<string, Effect | undefined>][] = [
        [firstHash, firstEffects],
        [expandedHash, { ...firstEffects, ...addedEffects }],
      ];
      for (const [hash, effects] of oldReleases) {
        for (const beat of beats) {
          beat.effect = effects[beat.id] ?? "none";
          delete beat.effectTarget;
        }
        expect(contentHash(story)).toBe(hash);
      }
    },
  );
  it("compiles an exact emphasis target and rejects missing, ambiguous, and misplaced targets", () => {
    const mark = (effect: string, target = "") =>
      source.replace(
        'mood="tension" effect="reveal"',
        `mood="tension" effect="${effect}"${target}`,
      );
    expect(
      compileStory(mark("emphasis", ' effectTarget="이름"'), assets).scenes[0]!
        .beats[3],
    ).toMatchObject({ effect: "emphasis", effectTarget: "이름" });
    expect(() => compileStory(mark("emphasis"), assets)).toThrow(
      /STORY_SCHEMA/,
    );
    expect(() =>
      compileStory(mark("emphasis", ' effectTarget="찾지 못할 단어"'), assets),
    ).toThrow(/EFFECT_TARGET/);
    expect(() =>
      compileStory(
        mark("emphasis", ' effectTarget="이름"').replace(
          "아무 이름도",
          "이름이나 이름도",
        ),
        assets,
      ),
    ).toThrow(/EFFECT_TARGET/);
    expect(() =>
      compileStory(mark("shake", ' effectTarget="이름"'), assets),
    ).toThrow(/STORY_SCHEMA/);
    expect(() => compileStory(mark("sentence-reveal"), assets)).toThrow(
      /EFFECT_SENTENCES/,
    );
  });
  it("rejects oversized emphasis and nonexistent speakers/assets", () => {
    expect(() =>
      compileStory(
        source.replace(
          "보낸 사람 칸에는 아무 이름도 없었다.",
          "가".repeat(121),
        ),
        assets,
      ),
    ).toThrow(/EFFECT_LENGTH/);
    expect(() =>
      compileStory(
        source.replace('speaker="clerk"', 'speaker="nobody"'),
        assets,
      ),
    ).toThrow(/SPEAKER/);
    expect(() =>
      compileStory(
        source.replace('background="mail-bg-01"', 'background="missing"'),
        assets,
      ),
    ).toThrow(/ASSET_REFERENCE/);
  });
});
