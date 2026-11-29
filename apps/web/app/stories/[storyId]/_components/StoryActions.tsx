"use client";
import { Button } from "@firstscene/ui/primitives";
import { StoryOpenLink } from "../../../../components/StoryCoverTransition";
import { useStoryRecords } from "../../../../features/reading-sync/use-reading-records";
import { saveStatus } from "../../../../features/reading-sync/reading-view";
export function StoryActions({
  storyId,
  version,
  firstBeatId,
}: {
  storyId: string;
  version: number;
  firstBeatId: string;
}) {
  const records = useStoryRecords(storyId);
  const { saved, hasProgress, animateOpening } = records;
  return (
    <>
      <div className="story-actions">
        <StoryOpenLink
          animate={!hasProgress && animateOpening}
          className="fs-button fs-primary fs-lg"
          href={"/read/" + storyId + (hasProgress ? "" : "#" + firstBeatId)}
        >
          {hasProgress ? "이어 읽기" : "첫 장면 읽기"}{" "}
          <span aria-hidden="true">→</span>
        </StoryOpenLink>
        <Button
          variant="secondary"
          disabled={!records.ready || records.paused}
          aria-pressed={saved}
          onClick={() =>
            records.setBookmark(storyId, version, "__story__", !saved)
          }
        >
          {saved ? "★ 작품 저장됨" : "☆ 작품 저장"}
        </Button>
        {hasProgress ? (
          <StoryOpenLink
            animate={animateOpening}
            className="fs-text-link"
            href={"/read/" + storyId + "#" + firstBeatId}
          >
            처음부터 읽기
          </StoryOpenLink>
        ) : null}
      </div>
      <p className="reading-note" role="status">
        {records.notice ??
          (records.hasPendingWrites
            ? saveStatus(records.status)
            : "저장한 작품은 이 브라우저의 내 서재에서 확인할 수 있어요.")}
      </p>
    </>
  );
}
