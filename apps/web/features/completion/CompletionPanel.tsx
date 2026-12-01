"use client";
import { useState } from "react";
import { FeedbackForm } from "./FeedbackForm";
import type {
  FeedbackWrite,
  FeedbackSendResult,
  ReaderSnapshot,
  ReadingView,
} from "../reading-sync/reading-view";
import { Button } from "@firstscene/ui/primitives";
import { StoryBrowseCard } from "../../components/StoryCoverTransition";
import type { StoryCardProps } from "@firstscene/ui/cards";
import type { ReadingAnchor, Story } from "@firstscene/story-schema";
import { storyBeats } from "@firstscene/reader-core";
import {
  allowsReadingMotion,
  reducedMotionMedia,
} from "../../lib/motion-policy";
import styles from "./CompletionPanel.module.css";

function completionAnchor(story: Story): ReadingAnchor | null {
  const last = storyBeats(story).at(-1);
  if (!last) return null;
  return {
    storyId: story.id,
    contentVersion: story.version,
    contentHash: story.contentHash,
    sceneId: last.scene.id,
    beatId: last.beat.id,
    fraction: 1,
    furthestOrdinal: last.ordinal,
    completed: true,
  };
}
export function CompletionPanel({
  story,
  nextStory,
  local,
  remote,
  onComplete,
  onFeedback,
  prepareFeedbackSession,
}: {
  story: Story;
  nextStory: StoryCardProps | undefined;
  local: Pick<
    ReaderSnapshot,
    "preferences" | "anchors" | "ready" | "storageError"
  >;
  remote: Pick<
    ReadingView,
    | "confirmedAnchor"
    | "pendingCompletion"
    | "epoch"
    | "hydrated"
    | "paused"
    | "status"
    | "storageError"
  >;
  onComplete: (anchor: ReadingAnchor) => boolean;
  prepareFeedbackSession: () => Promise<string | null>;
  onFeedback: (
    input: FeedbackWrite,
    epoch: string,
  ) => Promise<FeedbackSendResult>;
}) {
  const [stampRequested, setStampRequested] = useState(false);
  const progress = remote.confirmedAnchor(story.id);
  const pending = remote.pendingCompletion(story.id);
  const confirmed = Boolean(
    progress?.completed &&
    remote.hydrated &&
    !remote.paused &&
    !["error", "expired"].includes(remote.status),
  );
  const temporary = pending || Boolean(local.anchors[story.id]?.completed);
  const unavailable = !local.ready || !remote.hydrated || remote.paused;
  const message = confirmed
    ? "완독 기록이 서버에 저장됐어요."
    : temporary
      ? local.storageError || remote.storageError
        ? "완독 표시는 이 화면에 유지돼요. 서버 저장 결과를 확인해 주세요."
        : "이 기기에 완독 표시를 임시 저장했어요. 서버 확인 전까지 임시 기록으로 남아요."
      : "마지막 문장까지 함께해 주셔서 고마워요. 완독 표시는 버튼으로 직접 남겨요.";
  const animateStamp = stampRequested && allowsReadingMotion(local.preferences);
  const label = confirmed
    ? "✓ 완독 기록 저장됨"
    : temporary
      ? remote.status === "saving"
        ? "완독 기록 저장 중…"
        : "완독 임시 표시됨"
      : "이 이야기를 다 읽었어요";
  return (
    <section
      className="reader-completion-panel"
      aria-labelledby={"completion-" + story.id}
    >
      <h2 id={"completion-" + story.id}>한 편의 이야기를 마치며</h2>
      <p className="reading-note" role="status">
        {message}
      </p>
      <div className="reader-completion-actions">
        <Button
          disabled={unavailable}
          aria-disabled={confirmed || temporary || unavailable}
          aria-busy={pending && remote.status === "saving"}
          variant={confirmed ? "secondary" : "primary"}
          onClick={() => {
            if (confirmed || temporary || unavailable) return;
            const anchor = completionAnchor(story);
            if (anchor && onComplete(anchor)) {
              if (
                allowsReadingMotion(
                  local.preferences,
                  matchMedia(reducedMotionMedia).matches,
                )
              )
                setStampRequested(true);
            }
          }}
        >
          {label}
        </Button>
        {confirmed ? (
          <span
            aria-hidden="true"
            className="reader-completion-stamp"
            data-stamp-style={
              story.id === "tide-station" ? "ticket" : "postmark"
            }
            data-animate={animateStamp || undefined}
            onAnimationEnd={() => setStampRequested(false)}
          >
            ✓
          </span>
        ) : null}
      </div>
      {nextStory ? (
        <div className="reader-next-story">
          <h2>다음 이야기</h2>
          <StoryBrowseCard {...nextStory} />
        </div>
      ) : null}
      <details className="reader-feedback">
        <summary className={styles.feedbackTrigger}>읽기 평가 남기기</summary>
        <FeedbackForm
          key={story.id + (remote.paused ? ":paused" : "")}
          storyId={story.id}
          cinematic={local.preferences.mode === "cinematic"}
          remote={remote}
          prepareSession={prepareFeedbackSession}
          onSubmit={onFeedback}
        />
      </details>
    </section>
  );
}
