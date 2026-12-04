import Link from "next/link";
import { StoryBrowseCard } from "../components/StoryCoverTransition";
import { CinematicPrologue } from "../components/CinematicPrologue";
import { SiteShell } from "../components/SiteShell";
import { PreviewCollection } from "../components/PreviewCollection";
import { catalog, asset } from "../lib/catalog";
import { storyCard } from "../components/story-card-props";
import { classicCover } from "../lib/classic-cover";
import { ClassicCard } from "../components/ClassicCard";
import { HomeBookshelf } from "../components/HomeBookshelf";
export default function Home() {
  const { originals, classics } = catalog;
  const featuredClassics = classics.slice(0, 4).map((story) => ({
    story,
    cover: classicCover(story.id, "card"),
  }));
  const classicsShelf = featuredClassics.flatMap(({ story, cover }) => {
    const texture =
      cover?.variants.find(
        ({ width, format }) => width === 640 && format === "webp",
      ) ??
      cover?.variants.find(
        ({ width, format }) => width === 320 && format === "webp",
      );
    return texture
      ? [
          {
            src: texture.path,
            title: story.title,
            author: story.author,
            href: `/stories/${story.id}`,
          },
        ]
      : [];
  });
  return (
    <SiteShell animateWordmark>
      <CinematicPrologue
        postCover={asset("mail-cover")}
        tideCover={asset("tide-cover")}
      />
      <section className="home-collection" id="read-now">
        <div className="section-heading">
          <h2>인터랙티브 소설 두 편</h2>
          <Link href="/discover" className="fs-text-link">
            완결작 모두 보기
          </Link>
        </div>
        <div className="story-grid">
          {originals.map((story) => (
            <StoryBrowseCard
              key={story.id}
              {...storyCard(story, asset(story.coverAssetId))}
            />
          ))}
        </div>
      </section>
      <section className="classic-home" aria-labelledby="classic-home-heading">
        <div className="section-heading">
          <h2 id="classic-home-heading">
            한국 근대문학 고전 {classics.length}편
          </h2>
          <Link href="/discover?status=ready" className="fs-text-link">
            지금 읽을 수 있는 모든 작품
          </Link>
        </div>
        <p className="reading-note">
          저작권 보호기간이 만료된 원작의 출처 표시된 전사본입니다. 오리지널
          시네마틱 작품과 구분됩니다.
        </p>
        <HomeBookshelf covers={classicsShelf} tone="classics" />
        {/* TODO: Remove this duplicate 2D list during the final refactor. */}
        <div className="classic-home-grid home-bookshelf-list">
          {featuredClassics.map(({ story, cover }, index) => (
            <ClassicCard
              key={story.id}
              story={story}
              index={index}
              cover={cover}
            />
          ))}
        </div>
      </section>
      <PreviewCollection />
    </SiteShell>
  );
}
