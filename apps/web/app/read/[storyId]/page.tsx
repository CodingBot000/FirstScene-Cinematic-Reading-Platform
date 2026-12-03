import { notFound } from "next/navigation";
import {
  catalog,
  storyById,
  asset,
  readableStaticParams,
} from "../../../lib/catalog";
import { storyCard } from "../../../components/story-card-props";
import { classicById } from "../../../lib/classic-catalog";
import { loadClassicManuscript } from "../../../lib/classic-content";
import { ClassicDocument } from "./_components/ClassicDocument";
import { ClassicReader } from "./_components/ClassicReader";
import { ReaderController } from "./_components/ReaderController";
export function generateStaticParams() {
  return readableStaticParams();
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;
  const entry = catalog.readableById(storyId);
  return {
    title:
      entry?.kind === "classic"
        ? `${entry.title} — ${entry.author}`
        : (entry?.title ?? "이야기를 찾을 수 없어요"),
    description: entry?.kind === "classic" ? entry.summary : undefined,
  };
}
export default async function Read({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;
  const entry = catalog.readableById(storyId);
  if (!entry) notFound();
  if (entry.kind === "classic") {
    const classic = classicById(entry.id);
    const manuscript = await loadClassicManuscript(entry.id);
    if (!classic || !manuscript) notFound();
    return (
      <ClassicReader title={classic.title}>
        <ClassicDocument story={classic} text={manuscript.text} />
      </ClassicReader>
    );
  }
  const story = storyById(entry.id);
  if (!story) notFound();
  const assets = Object.fromEntries(
    story.scenes
      .flatMap((scene) => [
        scene.backgroundAssetId,
        ...(scene.portraitAssetId ? [scene.portraitAssetId] : []),
      ])
      .map((id) => [id, asset(id)]),
  );
  const next = catalog.nextOriginal(story.id);
  return (
    <ReaderController
      key={story.id}
      story={story}
      assets={assets}
      openingCover={asset(story.coverAssetId)}
      nextStory={next ? storyCard(next, asset(next.coverAssetId)) : undefined}
    />
  );
}
