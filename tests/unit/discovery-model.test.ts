import { describe, expect, it } from "vitest";
import { vi } from "vitest";
import { catalog } from "../../apps/web/lib/catalog";

vi.mock("server-only", () => ({}));
import {
  canonicalFilters,
  filterDiscovery,
  parseDiscoveryParams,
  parseDiscoverySearch,
  selectAvailability,
  selectGenre,
  serializeDiscoverySearch,
} from "../../apps/web/lib/discovery-model";

describe("discovery model and state boundaries", () => {
  it("keeps 2 original, 20 public-domain classics and 34 unpublished concepts distinct", () => {
    expect(catalog.previews).toHaveLength(34);
    const result = filterDiscovery(catalog, canonicalFilters({}));
    expect(result.ready).toHaveLength(2);
    expect(result.classics).toHaveLength(20);
    expect(result.coming).toHaveLength(34);
    expect(result.count).toBe(56);
  });
  it("returns classics for readable status, but not for unpublished concepts", () => {
    const readyOnly = filterDiscovery(
      catalog,
      canonicalFilters({ status: "ready", q: "김유정" }),
    );
    expect(readyOnly.classics.length).toBeGreaterThan(0);
    expect(readyOnly.coming).toHaveLength(0);
    const comingOnly = filterDiscovery(
      catalog,
      canonicalFilters({ status: "coming" }),
    );
    expect(comingOnly.classics).toHaveLength(0);
    expect(comingOnly.coming).toHaveLength(34);
  });
  it("normalizes URL query and prevents invalid ready+preview genre", () => {
    const parsed = parseDiscoverySearch(
      "?q=%ED%95%9C%EA%B8%80&status=ready&genre=city&mood=oops",
    );
    expect(parsed).toMatchObject({
      q: "한글",
      status: "ready",
      genre: "all",
      mood: "all",
    });
    expect(serializeDiscoverySearch(parsed)).toBe(
      "?q=%ED%95%9C%EA%B8%80&status=ready",
    );
  });
  it("shares first-value semantics, NFC and the 80-unit limit across server and browser", () => {
    const query = "동백꽃".normalize("NFD") + "가".repeat(100);
    const server = parseDiscoveryParams({
      q: [query, "다른 제목"],
      status: ["ready", "coming"],
      mood: ["invalid", "calm"],
      genre: "city",
    });
    const browser = parseDiscoverySearch(
      new URLSearchParams([
        ["q", query],
        ["q", "다른 제목"],
        ["status", "ready"],
        ["status", "coming"],
        ["mood", "invalid"],
        ["mood", "calm"],
        ["genre", "city"],
      ]).toString(),
    );
    expect(server).toEqual(browser);
    expect(server).toEqual({
      q: "동백꽃" + "가".repeat(77),
      status: "ready",
      mood: "all",
      genre: "all",
    });
    expect(parseDiscoverySearch(serializeDiscoverySearch(server))).toEqual(
      server,
    );
    expect(
      parseDiscoveryParams({ q: [], mood: undefined, genre: "missing" }),
    ).toEqual(canonicalFilters({}));
    expect(parseDiscoveryParams({ q: ["", "제목"] }).q).toBe("");
  });
  it("keeps genres within upcoming works without changing an explicit availability choice", () => {
    const readable = selectGenre(canonicalFilters({ status: "ready" }), "city");
    expect(readable).toMatchObject({ status: "ready", genre: "all" });
    expect(filterDiscovery(catalog, readable).count).toBe(22);

    const upcoming = selectGenre(
      selectAvailability(readable, "coming"),
      "city",
    );
    expect(serializeDiscoverySearch(upcoming)).toBe(
      "?status=coming&genre=city",
    );
    expect(filterDiscovery(catalog, upcoming).coming).toHaveLength(7);
    expect(
      filterDiscovery(catalog, selectAvailability(upcoming, "all")).count,
    ).toBe(56);

    expect(parseDiscoverySearch("?genre=city")).toEqual(upcoming);
    expect(parseDiscoverySearch("?status=coming&genre=city")).toEqual(upcoming);
    expect(parseDiscoverySearch("?status=ready&genre=city")).toEqual(readable);
    expect(parseDiscoverySearch("?status=all&genre=city")).toEqual(
      canonicalFilters({}),
    );
  });
  it("filters Korean text and mood with no availability misrepresentation", () => {
    const mystery = filterDiscovery(
      catalog,
      canonicalFilters({ q: "수심", mood: "mystery", status: "ready" }),
    );
    expect(mystery.ready.map((story) => story.id)).toEqual(["tide-station"]);
    expect(mystery.coming).toEqual([]);
    const none = filterDiscovery(
      catalog,
      canonicalFilters({ q: "찾을수없는제목" }),
    );
    expect(none.count).toBe(0);
  });

  it("matches titles, authors and original tags with surrounding spaces", () => {
    const find = (q: string) =>
      filterDiscovery(catalog, canonicalFilters({ q }));
    expect(find(" 동백꽃 ").classics.map(({ id }) => id)).toEqual([
      "classic-camellias",
    ]);
    expect(find("김유정").classics.length).toBeGreaterThan(1);
    expect(find("판타지").ready.map(({ id }) => id)).toContain("post-office");
  });
});
