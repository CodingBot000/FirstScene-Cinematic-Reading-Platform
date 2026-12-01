"use client";

import { type MouseEvent, useRef, useState } from "react";
import { PreviewCover } from "./preview/PreviewCover";
import { usePreviewShelfNavigation } from "./usePreviewShelfNavigation";
import { PreviewNotice } from "./preview/PreviewNotice";
import { reducedMotionMedia } from "../lib/motion-policy";
import {
  previewCount,
  previewShelves,
  type PreviewStory,
} from "../lib/preview-catalog";

function scrollToShelf(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    window.matchMedia(reducedMotionMedia).matches
  ) {
    return;
  }

  const { hash } = event.currentTarget;
  const shelf = document.getElementById(hash.slice(1));
  if (!shelf) return;

  event.preventDefault();
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  shelf.focus({ preventScroll: true });
  // Set the viewport destination explicitly so smooth scrolling lands below
  // both sticky navigation rows in WebKit.
  const headerOffset =
    Number.parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    ) || 0;
  const shelfOffset =
    Number.parseFloat(getComputedStyle(shelf).scrollMarginTop) || 0;
  window.scrollTo({
    top:
      window.scrollY +
      shelf.getBoundingClientRect().top -
      headerOffset -
      shelfOffset,
    behavior: "smooth",
  });
}

export function PreviewCollection() {
  const [selected, setSelected] = useState<PreviewStory | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const activeShelf = usePreviewShelfNavigation(rootRef);

  return (
    <section
      className="preview-collection"
      id="coming-soon"
      aria-labelledby="preview-heading"
      ref={rootRef}
    >
      <div className="preview-collection-intro">
        <h2 id="preview-heading">
          아직 열리지 않은
          <br />
          {previewCount}개의 세계
        </h2>
        <p className="preview-availability">
          아래 작품들은 콘셉트 미리보기이며, 본문은 아직 공개되지 않았습니다.
        </p>
      </div>

      <nav
        className="preview-jump-nav"
        aria-label="공개 예정 이야기 장르 바로가기"
      >
        {previewShelves.map((shelf) => (
          <a
            key={shelf.id}
            href={`#preview-${shelf.id}`}
            onClick={scrollToShelf}
            aria-current={activeShelf === shelf.id ? "location" : undefined}
          >
            {shelf.title}
          </a>
        ))}
        <span className="preview-track" aria-hidden="true">
          <span className="preview-track-fill" />
        </span>
      </nav>

      {previewShelves.map((shelf, groupIndex) => (
        <section
          className="preview-shelf"
          id={`preview-${shelf.id}`}
          tabIndex={-1}
          aria-labelledby={`preview-heading-${shelf.id}`}
          key={shelf.id}
        >
          <div className="preview-shelf-heading">
            <p className="preview-shelf-genre">{shelf.genre}</p>
            <h3 id={`preview-heading-${shelf.id}`}>{shelf.title}</h3>
            <p className="preview-shelf-description">{shelf.description}</p>
          </div>

          <div className="preview-grid">
            {shelf.stories.map((story, index) => (
              <article
                key={story.id}
                className="preview-tile"
                style={{ transitionDelay: `${Math.min(index % 4, 3) * 65}ms` }}
              >
                <button
                  className="preview-card"
                  type="button"
                  onClick={() => setSelected(story)}
                  aria-label={`${story.title}, 공개 준비 중 안내 열기`}
                >
                  <PreviewCover
                    story={story}
                    serial={`FIRSTSCENE / ${String(groupIndex + 1).padStart(2, "0")}`}
                    imprint="AN ORIGINAL FICTION"
                  />
                  <span className="preview-card-meta">
                    <span className="preview-card-name">{story.title}</span>
                    <span className="preview-card-status">공개 예정</span>
                  </span>
                  <span className="preview-card-summary">{story.summary}</span>
                </button>
              </article>
            ))}
          </div>
        </section>
      ))}

      <PreviewNotice
        story={selected}
        onDismiss={() => setSelected(null)}
        href="/discover?status=ready"
        linkLabel="읽을 수 있는 작품 둘러보기"
      />
    </section>
  );
}
