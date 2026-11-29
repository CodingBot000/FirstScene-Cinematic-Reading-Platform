import type { AssetProps } from "@firstscene/ui/images";
import type { StoryCardProps } from "@firstscene/ui/cards";
import type { OriginalEntry } from "../lib/catalog-model";

export function storyCard(
  { id, title, summary, tags }: OriginalEntry,
  cover: AssetProps,
): StoryCardProps {
  return { id, title, summary, cover, href: "/stories/" + id, tags };
}
