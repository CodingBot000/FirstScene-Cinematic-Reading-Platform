import { HomeBookshelf } from "./HomeBookshelf";
import { previewCount, previewShelves } from "../lib/preview-catalog";

const upcomingHref = "/discover?status=coming";

export function PreviewCollection() {
  const previewCovers = previewShelves.flatMap(
    ({ id, genre, stories: [story] }) =>
      story?.artworkAsset
        ? [
            {
              src: story.artworkAsset,
              title: story.title,
              href: upcomingHref + "&genre=" + id,
              anchor: "preview-" + id,
              linkLabel: `${genre} 예정작 보기`,
            },
          ]
        : [],
  );
  const extraCovers = previewShelves
    .flatMap(({ id, genre, stories }) => {
      const story = stories.slice(1).find(({ artworkAsset }) => artworkAsset);
      return story?.artworkAsset
        ? [
            {
              src: story.artworkAsset,
              title: story.title,
              href: upcomingHref + "&genre=" + id,
              linkLabel: `${story.title}, ${genre} 예정작 보기`,
            },
          ]
        : [];
    })
    .slice(0, 3);
  return (
    <section className="preview-collection" aria-labelledby="coming-soon">
      <div className="preview-collection-heading">
        <h2 id="coming-soon" tabIndex={-1}>
          공개 예정작
        </h2>
        <a className="fs-text-link" href={upcomingHref}>
          공개 예정작 {previewCount}편 모두 보기
        </a>
      </div>

      <HomeBookshelf
        covers={[...previewCovers, ...extraCovers]}
        tone="upcoming"
      />
      {/* TODO: Remove this duplicate 2D list during the final refactor.
      <div className="preview-featured-grid home-bookshelf-list">
        {previewShelves.map(({ id, genre, stories: [story] }) => {
          if (!story) return null;
          const anchor = "preview-" + id;
          return (
            <article
              key={id}
              className="preview-featured-card"
              aria-labelledby={anchor}
            >
              <h3 id={anchor} tabIndex={-1}>
                {story.title}
              </h3>
              <div aria-hidden="true">
                <PreviewCover story={story} serial={genre} />
              </div>
              <p>{story.summary}</p>
              <a className="fs-text-link" href={upcomingHref + "&genre=" + id}>
                {genre} 예정작 보기
              </a>
            </article>
          );
        })}
      </div>
      */}
    </section>
  );
}
