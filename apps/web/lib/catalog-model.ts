import type { Story } from "@firstscene/story-schema";
import type { ClassicSummary } from "./classic-catalog";
import type { PreviewListing } from "./preview-catalog";

export type OriginalEntry = Pick<
  Story,
  "id" | "title" | "summary" | "tags" | "genre" | "coverAssetId"
> & { kind: "original" };
export type ClassicEntry = Pick<
  ClassicSummary,
  "id" | "title" | "summary" | "author"
> & { kind: "classic" };
export type ReadableEntry = OriginalEntry | ClassicEntry;
export type CatalogEntry = ReadableEntry | PreviewListing;

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function validMetadata(entry: CatalogEntry): boolean {
  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id) ||
    !hasText(entry.title) ||
    !hasText(entry.summary)
  )
    return false;
  switch (entry.kind) {
    case "original":
      return (
        hasText(entry.genre) &&
        hasText(entry.coverAssetId) &&
        Array.isArray(entry.tags) &&
        entry.tags.every(hasText)
      );
    case "classic":
      return hasText(entry.author);
    case "preview":
      return (
        hasText(entry.shelfId) &&
        hasText(entry.shelfTitle) &&
        hasText(entry.genreLabel) &&
        hasText(entry.palette) &&
        hasText(entry.symbol)
      );
    default:
      return false;
  }
}

export function isReadable(entry: CatalogEntry): entry is ReadableEntry {
  return entry.kind === "original" || entry.kind === "classic";
}

// Only originals have scene effects and server-backed reading records.
export function supportsReadingRecords(
  entry: CatalogEntry,
): entry is OriginalEntry {
  return entry.kind === "original";
}

export function indexCatalog(entries: readonly CatalogEntry[]) {
  const byId = new Map<string, CatalogEntry>();
  for (const entry of entries) {
    if (!validMetadata(entry))
      throw new Error("Invalid catalog metadata: " + entry.id);
    if (byId.has(entry.id))
      throw new Error("Duplicate catalog ID: " + entry.id);
    byId.set(entry.id, entry);
  }
  const originals = entries.filter(supportsReadingRecords);
  const classics = entries.filter((entry) => entry.kind === "classic");
  const previews = entries.filter((entry) => entry.kind === "preview");
  return {
    originals,
    classics,
    previews,
    readable: entries.filter(isReadable),
    readableById(id: string): ReadableEntry | undefined {
      const entry = byId.get(id);
      return entry && isReadable(entry) ? entry : undefined;
    },
    nextOriginal(id: string) {
      return originals.find((entry) => entry.id !== id);
    },
  };
}
