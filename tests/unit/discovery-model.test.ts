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
  it("changes filter choices without silently hiding every readable story", () => {
    let filters = canonicalFilters({ status: "ready" });
    filters = selectGenre(filters, "city");
    expect(filters).toMatchObject({ status: "coming", genre: "city" });
    expect(filterDiscovery(catalog, filters).coming).toHaveLength(7);
    filters = selectAvailability(filters, "ready");
    expect(filters.genre).toBe("all");
    expect(filterDiscovery(catalog, filters).ready).toHaveLength(2);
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
});
