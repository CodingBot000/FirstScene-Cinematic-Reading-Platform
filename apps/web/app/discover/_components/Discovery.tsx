"use client";

import { useCallback, useState, type ReactNode } from "react";
import { EmptyState } from "@firstscene/ui/primitives";
import { StoryBrowseCard } from "../../../components/StoryCoverTransition";
import type { ClassicEntry, OriginalEntry } from "../../../lib/catalog-model";
import { storyCard } from "../../../components/story-card-props";
import { ClassicCard } from "../../../components/ClassicCard";
import type { AssetProps } from "@firstscene/ui/images";
import type { ClassicCover } from "../../../lib/classic-cover";
import {
  previewCount,
  previewListings,
  type PreviewListing,
  previewShelves,
  type PreviewStory,
} from "../../../lib/preview-catalog";
import { PreviewCover } from "../../../components/preview/PreviewCover";
import { PreviewNotice } from "../../../components/preview/PreviewNotice";
import { useDiscoveryQuery } from "../../../components/useDiscoveryQuery";
import { useCatalogFlip } from "../../../components/useCatalogFlip";
import {
  filterDiscovery,
  type DiscoveryFilters,
} from "../../../lib/discovery-model";

function DiscoveryFilter({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="discovery-filter">
      <legend className="fs-sr-only">{title}</legend>
      <div className="discovery-filter-row">
        <span className="discovery-filter-title" aria-hidden="true">
          {title}
        </span>
        <div className="discovery-filter-options">{children}</div>
      </div>
    </fieldset>
  );
}

function PreviewCard({
  story,
  index,
  onSelect,
}: {
  story: PreviewListing;
  index: number;
  onSelect: (story: PreviewStory) => void;
}) {
  return (
    <article
      className="discovery-preview-card"
      data-preview-story={story.id}
      data-flip-id={`preview-${story.id}`}
    >
      <button
        type="button"
        className="preview-card"
        onClick={() => onSelect(story)}
        aria-label={`${story.title}, 공개 준비 중 안내 열기`}
      >
        <PreviewCover
          story={story}
          serial={`FIRSTSCENE / ${String(index + 1).padStart(2, "0")}`}
        />
        <span className="preview-card-meta">
          <span className="preview-card-name">{story.title}</span>
          <span className="preview-card-status">공개 예정</span>
        </span>
        <span className="discovery-preview-genre">{story.genreLabel}</span>
        <span className="preview-card-summary">{story.summary}</span>
      </button>
    </article>
  );
}

export function Discovery({
  originals,
  classics,
  originalCovers,
  classicCovers,
  initialFilters,
}: {
  originals: readonly OriginalEntry[];
  classics: readonly ClassicEntry[];
  originalCovers: Record<string, AssetProps>;
  classicCovers: Record<string, ClassicCover | undefined>;
  initialFilters: DiscoveryFilters;
}) {
  const query = useDiscoveryQuery(initialFilters);
  const { search } = query;
  const attachSearchInput = useCallback(
    (input: HTMLInputElement | null) => {
      // Keep text entered into the server-rendered control before hydration.
      if (input && input.value !== input.defaultValue) search(input.value);
    },
    [search],
  );
  const { q, mood, status, genre } = query.filters;
  const {
    ready: visibleReady,
    classics: visibleClassics,
    coming: visibleComing,
    count,
  } = filterDiscovery(
    { originals, classics, previews: previewListings },
    query.filters,
  );
  const readableCount = originals.length + classics.length;
  const [selected, setSelected] = useState<PreviewStory | null>(null);
  const { container: catalogRef, transition: transitionCatalog } =
    useCatalogFlip(
      [
        ...visibleReady.map((story) => story.id),
        ...visibleClassics.map((story) => story.id),
        ...visibleComing.map((story) => story.id),
      ].join("|"),
    );
  const reset = () => transitionCatalog(query.reset);

  return (
    <>
      <form className="discovery-form" method="get" action="/discover">
        <div className="search-row">
          <input
            id="story-search"
            ref={attachSearchInput}
            name="q"
            type="search"
            maxLength={80}
            value={q}
            onChange={(event) => search(event.target.value)}
            placeholder="제목, 장르, 장면을 검색해 보세요"
            aria-label="작품 제목 검색"
          />
          <button type="submit" className="fs-button fs-secondary">
            검색
          </button>
        </div>

        <div className="discovery-filters">
          <DiscoveryFilter title="공개 상태">
            {(
              [
                ["all", `전체 ${readableCount + previewCount}`],
                ["ready", `지금 읽기 ${readableCount}`],
                ["coming", `공개 예정 ${previewCount}`],
              ] as const
            ).map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="status"
                  value={value}
                  checked={status === value}
                  onChange={() => transitionCatalog(() => query.status(value))}
                />
                <span>{label}</span>
              </label>
            ))}
          </DiscoveryFilter>

          <DiscoveryFilter title="분위기">
            {(
              [
                ["all", "모든 분위기"],
                ["calm", "잔잔함"],
                ["mystery", "미스터리"],
              ] as const
            ).map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="mood"
                  value={value}
                  checked={mood === value}
                  onChange={() => transitionCatalog(() => query.mood(value))}
                />
                <span>{label}</span>
              </label>
            ))}
          </DiscoveryFilter>

          <DiscoveryFilter title="장르 컬렉션">
            <label>
              <input
                type="radio"
                name="genre"
                value="all"
                checked={genre === "all"}
                onChange={() => transitionCatalog(() => query.genre("all"))}
              />
              <span>모든 장르</span>
            </label>
            {previewShelves.map((shelf) => (
              <label key={shelf.id}>
                <input
                  type="radio"
                  name="genre"
                  value={shelf.id}
                  checked={genre === shelf.id}
                  onChange={() =>
                    transitionCatalog(() => query.genre(shelf.id))
                  }
                />
                <span>{shelf.genre}</span>
              </label>
            ))}
          </DiscoveryFilter>
        </div>
      </form>

      <div className="discovery-result-heading">
        <p className="results-count" role="status">
          {count}편의 이야기
          {visibleReady.length + visibleClassics.length > 0
            ? ` · 읽기 가능 ${visibleReady.length + visibleClassics.length}편`
            : ""}
          {visibleComing.length > 0
            ? ` · 공개 예정 ${visibleComing.length}편`
            : ""}
        </p>
        <button
          type="button"
          className="fs-text-link discovery-reset"
          onClick={reset}
        >
          필터 초기화
        </button>
      </div>

      {count ? (
        <div
          className="discovery-catalog"
          ref={catalogRef}
          key={`${status}:${mood}:${genre}`}
        >
          {visibleReady.map((story) => (
            <div
              key={story.id}
              className="discovery-finished-card"
              data-flip-id={`ready-${story.id}`}
            >
              <StoryBrowseCard
                {...storyCard(story, originalCovers[story.id]!)}
              />
            </div>
          ))}
          {visibleClassics.map((story, index) => (
            <div
              key={story.id}
              className="discovery-classic-card"
              data-classic-story={story.id}
              data-flip-id={`classic-${story.id}`}
            >
              <ClassicCard
                story={story}
                index={index}
                cover={classicCovers[story.id]}
                discovery
              />
            </div>
          ))}
          {visibleComing.map((story, index) => (
            <PreviewCard
              key={story.id}
              story={story}
              index={index}
              onSelect={setSelected}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="조건에 맞는 이야기가 없어요."
          description="다른 제목이나 장르를 선택해 보세요."
          action={
            <button
              type="button"
              className="fs-button fs-secondary"
              onClick={reset}
            >
              전체 작품 보기
            </button>
          }
        />
      )}

      <PreviewNotice
        readableCounts={{
          originals: originals.length,
          classics: classics.length,
        }}
        story={selected}
        onDismiss={() => setSelected(null)}
        href="/discover?status=ready"
        linkLabel="지금 읽을 수 있는 작품 보기"
      />
    </>
  );
}
