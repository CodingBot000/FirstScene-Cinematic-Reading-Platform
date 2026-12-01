import { PreviewCover } from "./preview/PreviewCover";
import { previewCount, previewShelves } from "../lib/preview-catalog";

const upcomingHref = "/discover?status=coming";

export function PreviewCollection() {
  return (
    <section
      className="preview-collection"
      id="coming-soon"
      aria-labelledby="preview-heading"
      tabIndex={-1}
    >
      <div className="preview-collection-heading">
        <h2 id="preview-heading">공개 예정작</h2>
        <a className="fs-text-link" href={upcomingHref}>
          공개 예정작 {previewCount}편 모두 보기
        </a>
      </div>

      <div className="preview-featured-grid">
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
    </section>
  );
}
