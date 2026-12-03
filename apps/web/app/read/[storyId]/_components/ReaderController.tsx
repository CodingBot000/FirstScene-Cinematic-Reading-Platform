"use client";
import { useReaderRecords } from "../../../../features/reading-sync/use-reading-records";
import { Component, memo, useCallback, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ReadingDocument, StoryReader } from "@firstscene/reader-react";
import type { AssetMap } from "@firstscene/reader-react";
import { Button, ErrorState } from "@firstscene/ui/primitives";
import { Dialog } from "@firstscene/ui/overlays";
import { ReaderToolbar } from "./ReaderToolbar";
import type { Story } from "@firstscene/story-schema";
import type { StoryCardProps } from "@firstscene/ui/cards";
import { CompletionPanel } from "../../../../features/completion/CompletionPanel";
import { ReaderFrame } from "./ReaderFrame";
import { ReaderSettingsDialog } from "./ReaderSettingsDialog";
import { useReadingPosition } from "./use-reading-position";
import type { AssetProps } from "@firstscene/ui/images";
import { illustrationEffects } from "./illustration-effects";
import { readerBackgroundEffects } from "./reader-background-effects";
import { StoryCoverTransition } from "../../../../components/StoryCoverTransition";

const ReaderStage = memo(StoryReader);

class ReaderBoundary extends Component<
  { story: Story; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <>
        <ErrorState
          title="연출을 불러오지 못했어요."
          message="아래의 일반 본문으로 계속 읽을 수 있어요."
          onRetry={() => this.setState({ failed: false })}
        />
        <ReadingDocument story={this.props.story} />
      </>
    );
  }
}
export function ReaderController({
  story,
  assets,
  nextStory,
  openingCover,
}: {
  story: Story;
  assets: AssetMap;
  nextStory: StoryCardProps | undefined;
  openingCover: AssetProps;
}) {
  const { store, snapshot, sync, syncSnapshot } = useReaderRecords(story);
  const prefs = snapshot.preferences;
  const writesPaused = syncSnapshot.paused;
  // The reader uses membership only. Keep identities stable across sync ACKs
  // that replace bookmark DTOs or their timestamps without changing the set.
  const bookmarkIds = syncSnapshot.bookmarks
    .filter((b) => b.storyId === story.id)
    .map((b) => b.targetId)
    .sort()
    .join(" ");
  const bookmarked = useMemo(
    () => (bookmarkIds ? bookmarkIds.split(" ") : []),
    [bookmarkIds],
  );
  const [dialog, setDialog] = useState<"settings" | "toc" | null>(null);
  const tocDestination = useRef<string | null>(null);
  const main = useRef<HTMLElement>(null);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const tocButton = useRef<HTMLButtonElement>(null);
  const settingsOpen = dialog === "settings";
  const position = useReadingPosition({
    storyId: story.id,
    scenes: story.scenes,
    ready: snapshot.ready,
    hydrated: syncSnapshot.hydrated,
    writesPaused,
    initialAnchor: snapshot.initialAnchor,
    remoteInitial: syncSnapshot.initialAnchor(story.id),
    saveLocalAnchor: store.saveLocalAnchor,
    syncAnchorOnExit: store.syncAnchorOnExit,
    settingsOpen,
  });
  const renderOpeningArtwork = useCallback(
    (artwork: ReactNode) => (
      <StoryCoverTransition storyId={story.id}>{artwork}</StoryCoverTransition>
    ),
    [story.id],
  );
  const onBookmark = useCallback(
    (beatId: string) =>
      sync.setBookmark(
        story.id,
        story.version,
        beatId,
        !bookmarked.includes(beatId),
      ),
    [sync, story.id, story.version, bookmarked],
  );
  return (
    <ReaderFrame
      theme={prefs.theme}
      ready={snapshot.ready}
      usesDefaultFontSize={snapshot.usesDefaultFontSize}
      onSkipToContent={(event) => {
        if (
          !main.current ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        const beatId = position.currentBeatId();
        const beat = beatId ? document.getElementById(beatId) : null;
        (beat ?? main.current).focus({ preventScroll: true });
      }}
    >
      <ReaderToolbar
        settingsButtonRef={settingsButton}
        tocButtonRef={tocButton}
        title={story.title}
        sceneIndex={position.sceneIndex + 1}
        sceneCount={story.scenes.length}
        onLeave={position.leave}
        onSettings={() => {
          position.rememberSettingsPosition();
          setDialog("settings");
        }}
        onToc={() => {
          tocDestination.current = null;
          setDialog("toc");
        }}
      />
      <main id="main" ref={main} tabIndex={-1}>
        {snapshot.storageError || syncSnapshot.storageError ? (
          <p className="reader-notice" role="status">
            임시 저장을 사용할 수 없어요
          </p>
        ) : null}
        {snapshot.notice ? (
          <p className="reader-notice">{snapshot.notice}</p>
        ) : null}
        {syncSnapshot.notice ? (
          <p className="reader-notice" role="status">
            {syncSnapshot.notice}
          </p>
        ) : null}
        {syncSnapshot.canRetry ? (
          <div className="reader-notice">
            <Button variant="secondary" onClick={sync.retry}>
              저장 상태 다시 확인
            </Button>
          </div>
        ) : null}
        {syncSnapshot.status === "delete-error" ? (
          <p className="reader-notice">
            <a href="/settings" className="fs-text-link">
              설정에서 기록 삭제 다시 시도하기
            </a>
          </p>
        ) : null}
        <ReaderBoundary story={story}>
          <ReaderStage
            key={story.contentHash + (snapshot.ready ? ":ready" : ":ssr")}
            story={story}
            assets={assets}
            sceneTransition="slide"
            illustrationEffects={illustrationEffects}
            backgroundEffect={readerBackgroundEffects[story.id]}
            openingCover={openingCover}
            renderOpeningArtwork={renderOpeningArtwork}
            preferences={prefs}
            layoutAnchor={position.layoutAnchor}
            layoutRevision={position.layoutRevision}
            onLayoutRestored={position.onLayoutRestored}
            {...(snapshot.ready ? { positionTracking: position.tracking } : {})}
            bookmarkedBeatIds={bookmarked}
            bookmarkDisabled={!snapshot.ready || writesPaused}
            onBookmark={onBookmark}
          />
        </ReaderBoundary>
        <CompletionPanel
          story={story}
          nextStory={nextStory}
          local={snapshot}
          remote={syncSnapshot}
          prepareFeedbackSession={sync.prepareFeedbackSession}
          onFeedback={sync.sendFeedback}
          onComplete={store.completeAnchor}
        />
      </main>
      <Dialog
        theme={prefs.theme}
        returnFocusTo={main}
        open={position.askingToResume && dialog === null}
        onOpenChange={(open) => {
          if (!open) position.chooseResume(false);
        }}
        title="마지막 읽은 위치에서 시작할까요?"
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => position.chooseResume(false)}
            >
              취소
            </Button>
            <Button onClick={() => position.chooseResume(true)}>확인</Button>
          </>
        }
      >
        {null}
      </Dialog>
      <ReaderSettingsDialog
        returnFocusTo={settingsButton}
        open={settingsOpen}
        onOpenChange={(open) => {
          setDialog(open ? "settings" : null);
          if (!open) position.clearSettingsPosition();
        }}
        onCloseAutoFocus={position.restoreSettingsPosition}
        preferences={prefs}
        usesDefaultFontSize={snapshot.usesDefaultFontSize}
        onChange={store.savePreferences}
        writesPaused={writesPaused}
      >
        {writesPaused && syncSnapshot.notice ? (
          <>
            <p className="reading-note" role="status">
              {syncSnapshot.notice}
            </p>
            <a href="/settings" className="fs-text-link">
              기록 삭제 상태 확인하기
            </a>
          </>
        ) : null}
        {snapshot.notice ? (
          <p className="reading-note" role="status">
            {snapshot.notice}
          </p>
        ) : null}
      </ReaderSettingsDialog>
      <Dialog
        theme={prefs.theme}
        returnFocusTo={tocButton}
        open={dialog === "toc"}
        onOpenChange={(open) => setDialog(open ? "toc" : null)}
        title="여섯 장면"
        description="장면을 선택하면 해당 제목으로 이동해요."
        onCloseAutoFocus={(event) => {
          const id = tocDestination.current;
          if (!id) return;
          event.preventDefault();
          tocDestination.current = null;
          const target = document.getElementById(id);
          target?.focus({ preventScroll: true });
          const lead = target?.previousElementSibling;
          const firstBeat = target?.parentElement?.querySelector("[data-beat]");
          if (
            lead?.classList.contains("fs-reader-mobile-image") &&
            lead.getClientRects().length &&
            firstBeat
          ) {
            // Keep the artwork above the caption visible and activate the scene
            // at the same reading line as a normal scroll.
            const artTop = lead.getBoundingClientRect().top - 88;
            const beatTop =
              firstBeat.getBoundingClientRect().top - innerHeight * 0.42 + 1;
            scrollTo({
              top: scrollY + Math.max(artTop, beatTop),
              behavior: "instant",
            });
          } else {
            target?.scrollIntoView({ behavior: "instant", block: "start" });
          }
        }}
      >
        <ol className="reader-toc-list">
          {story.scenes.map((scene, index) => (
            <li key={scene.id}>
              <a
                href={"#" + scene.beats[0]!.id}
                onClick={(event) => {
                  event.preventDefault();
                  tocDestination.current = scene.id;
                  history.pushState(
                    history.state,
                    "",
                    "#" + scene.beats[0]!.id,
                  );
                  setDialog(null);
                }}
              >
                {String(index + 1).padStart(2, "0")} {scene.title}
              </a>
            </li>
          ))}
        </ol>
      </Dialog>
    </ReaderFrame>
  );
}
