import { describe, expect, it, vi } from "vitest";
import {
  asset,
  catalog,
  readableStaticParams,
  stories,
} from "../../apps/web/lib/catalog";
import {
  indexCatalog,
  supportsReadingRecords,
} from "../../apps/web/lib/catalog-model";
import {
  filterDiscovery,
  canonicalFilters,
} from "../../apps/web/lib/discovery-model";
vi.mock("server-only", () => ({}));

describe("typed catalog and publication boundary", () => {
  it("indexes 56 distinct entries and statically routes just the 22 readable works", () => {
    expect(catalog.originals).toHaveLength(2);
    expect(catalog.classics).toHaveLength(20);
    expect(catalog.previews).toHaveLength(34);
    expect(readableStaticParams()).toEqual(
      [...catalog.originals, ...catalog.classics].map(({ id }) => ({
        storyId: id,
      })),
    );
    for (const entry of catalog.readable)
      expect(catalog.readableById(entry.id)).toBe(entry);
    for (const entry of catalog.previews)
      expect(catalog.readableById(entry.id)).toBeUndefined();
    expect(catalog.readableById("unlisted-story")).toBeUndefined();
    expect(
      catalog.readable.filter(supportsReadingRecords).map((entry) => entry.id),
    ).toEqual(stories.map((story) => story.id));
    for (const entry of catalog.originals)
      expect(asset(entry.coverAssetId).variants.length).toBeGreaterThan(0);
  });

  it("rejects a cross-kind collision and malformed classification", () => {
    const original = catalog.originals[0]!;
    const classic = catalog.classics[0]!;
    expect(() =>
      indexCatalog([original, { ...classic, id: original.id }]),
    ).toThrow("Duplicate catalog ID: " + original.id);
    expect(() => indexCatalog([{ ...classic, author: "" }])).toThrow(
      "Invalid catalog metadata: " + classic.id,
    );
    expect(() =>
      indexCatalog([{ ...original, kind: "preview" } as never]),
    ).toThrow("Invalid catalog metadata: " + original.id);
  });

  it("projects synthetic metadata into search and handles an empty or one-original catalog", () => {
    const original = {
      ...catalog.originals[0]!,
      id: "new-original",
      title: "강가의 책",
    };
    const classic = {
      ...catalog.classics[0]!,
      id: "new-classic",
      title: "강가의 친구",
    };
    const preview = {
      ...catalog.previews[0]!,
      id: "new-preview",
      title: "강가의 약속",
    };
    const fixture = indexCatalog([original, classic, preview]);
    expect(
      filterDiscovery(fixture, canonicalFilters({ q: "강가" })),
    ).toMatchObject({
      ready: [original],
      classics: [classic],
      coming: [preview],
      count: 3,
    });
    expect(indexCatalog([]).nextOriginal("absent")).toBeUndefined();
    expect(fixture.nextOriginal(original.id)).toBeUndefined();
    const other = { ...original, id: "another-original" };
    expect(indexCatalog([original, other]).nextOriginal(original.id)).toBe(
      other,
    );
  });
});
