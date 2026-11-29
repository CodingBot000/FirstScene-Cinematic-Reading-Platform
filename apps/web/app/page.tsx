import Link from "next/link";
import { StoryBrowseCard } from "../components/StoryCoverTransition";
import { CinematicPrologue } from "../components/CinematicPrologue";
import { EditorialInterlude } from "../components/EditorialInterlude";
import { SiteShell } from "../components/SiteShell";
import {
  PreviewCollection,
  PreviewTeaser,
} from "../components/PreviewCollection";
import { catalog, asset } from "../lib/catalog";
import { storyCard } from "../components/story-card-props";
import { classicCover } from "../lib/classic-cover";
import { ClassicCard } from "../components/ClassicCard";
export default function Home() {
  const { originals, classics } = catalog;
  const readableCounts = {
    originals: originals.length,
    classics: classics.length,
  };
  return (
    <SiteShell>
      <CinematicPrologue
        postCover={asset("mail-cover")}
        tideCover={asset("tide-cover")}
      />
      <PreviewTeaser readableCounts={readableCounts} />
      <section className="home-collection" id="read-now">
        <div className="section-heading">
          <h2>지금 읽을 수 있는 두 편</h2>
          <Link href="/discover" className="fs-text-link">
            완결작 모두 보기 <span aria-hidden="true">↗</span>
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
            지금 읽을 수 있는 모든 작품 →
          </Link>
        </div>
        <p className="reading-note">
          저작권 보호기간이 만료된 원작의 출처 표시된 전사본입니다. 오리지널
          시네마틱 작품과 구분됩니다.
        </p>
        <div className="classic-home-grid">
          {classics.slice(0, 4).map((story, index) => (
            <ClassicCard
              key={story.id}
              story={story}
              index={index}
              cover={classicCover(story.id, "card")}
            />
          ))}
        </div>
      </section>
      <EditorialInterlude />
      <PreviewCollection readableCounts={readableCounts} />
      <section className="reading-intro">
        <h2>연출은 선택할 수 있어요.</h2>
        <div className="intro-columns">
          <div>
            <h3>일반 읽기</h3>
            <p>움직임 없이 문장에 집중하세요.</p>
          </div>
          <div>
            <h3>연출 읽기</h3>
            <p>장면과 분위기를 따라 천천히 읽어보세요.</p>
          </div>
          <div>
            <h3>효과 줄이기</h3>
            <p>움직임을 줄이고, 고요한 장면에 머무르세요.</p>
          </div>
        </div>
        <p className="disclosure">
          시네마틱 오리지널 {originals.length}편은 AI를 활용해
          제작·검토했습니다. 고전 {classics.length}편은 저작권 보호기간이 만료된
          원작을 별도로 수록했습니다.
        </p>
      </section>
    </SiteShell>
  );
}
