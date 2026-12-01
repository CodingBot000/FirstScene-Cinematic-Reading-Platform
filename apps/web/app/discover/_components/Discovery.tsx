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

const searchLabel = "제목·저자·키워드 검색";

function DiscoveryFilter({
  title,
  scope,
  children,
}: {
  title: string;
  scope?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="discovery-filter">
      <legend className="fs-sr-only">
        {title}
        {scope ? ` (${scope})` : null}
      </legend>
      <div className="discovery-filter-row">
        <span className="discovery-filter-title" aria-hidden="true">
          {title}
          {scope ? <small>{scope}</small> : null}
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
  const { mood, status, genre } = query.filters;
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
      <form
        className="discovery-form"
        method="get"
        action="/discover"
        onSubmit={(event) => {
          event.preventDefault();
          query.submit();
        }}
      >
        <div className="search-row">
          <input
            id="story-search"
            ref={attachSearchInput}
            name="q"
            type="search"
            maxLength={80}
            value={query.query}
            onChange={(event) => search(event.target.value)}
            onCompositionStart={query.compositionStart}
            onCompositionEnd={(event) =>
              query.compositionEnd(event.currentTarget.value)
            }
            placeholder={searchLabel}
            aria-label={searchLabel}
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

          <DiscoveryFilter title="분위기" scope="고전 제외">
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

          {status === "coming" ? (
            <DiscoveryFilter title="예정작 장르">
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
          ) : null}
        </div>
      </form>

      <p className="fs-sr-only" role="status">
        {count}편의 이야기
      </p>
      <div className="discovery-result-actions">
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
          description="다른 검색어를 입력하거나 필터를 바꿔 보세요."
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
        story={selected}
        onDismiss={() => setSelected(null)}
        href="/discover?status=ready"
        linkLabel="지금 읽을 수 있는 작품 보기"
      />
    </>
  );
}
