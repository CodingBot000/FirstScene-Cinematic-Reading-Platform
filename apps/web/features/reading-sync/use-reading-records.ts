"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type {
  ReaderPrefs,
  ReadingAnchor,
  Story,
} from "@firstscene/story-schema";
import { allowsReadingMotion } from "../../lib/motion-policy";
import { initialAnchors, readingView } from "./reading-view";
import { createReaderStore } from "./local-store";
import { desiredBookmarks } from "./selectors";
import {
  readingSync,
  useReadingSync,
  useReadingSyncLifecycle,
} from "./use-reading-sync";

function useCache(story?: Story) {
  return useMemo(() => createReaderStore(story), [story]);
}

function useLocalRecords(story?: Story) {
  const cache = useCache(story);
  const local = useSyncExternalStore(
    cache.subscribe,
    cache.getSnapshot,
    cache.getServerSnapshot,
  );
  return { cache, local };
}

function useSavePreferences(cache: ReturnType<typeof createReaderStore>) {
  return useCallback(
    (preferences: ReaderPrefs, defaultFontSizeSelected?: boolean) => {
      if (!readingSync.canWriteLocal()) return;
      readingSync.savePreferences(preferences);
      cache.savePreferences(preferences, defaultFontSizeSelected);
    },
    [cache],
  );
}

export function useReadingMotionPreference() {
  const cache = useCache();
  const getServerValue = useCallback(
    () => allowsReadingMotion(cache.getServerSnapshot().preferences),
    [cache],
  );
  const getValue = useCallback(
    () => allowsReadingMotion(cache.getSnapshot().preferences),
    [cache],
  );
  const animate = useSyncExternalStore(
    cache.subscribe,
    getValue,
    getServerValue,
  );
  // Keep authenticated cache hydration without subscribing the link to remote writes.
  useReadingSyncLifecycle();
  return animate;
}

function usePreferenceControls() {
  const { cache, local } = useLocalRecords();
  return {
    local,
    remote: useReadingSync(),
    savePreferences: useSavePreferences(cache),
  };
}

export function useReaderPreferences() {
  const { local, remote, savePreferences } = usePreferenceControls();
  return {
    preferences: local.preferences,
    usesDefaultFontSize: local.usesDefaultFontSize,
    ready: local.ready,
    paused: remote.paused,
    notice: remote.notice,
    savePreferences,
  };
}

export function useRecordSettings() {
  const { local, remote, savePreferences } = usePreferenceControls();
  return {
    preferences: local.preferences,
    usesDefaultFontSize: local.usesDefaultFontSize,
    ready: local.ready,
    paused: remote.paused,
    status: remote.status,
    localNotice: local.notice,
    notice: remote.notice,
    autoRetryPending: remote.autoRetryPending,
    deletionNotice: remote.notice,
    canRetry: remote.canRetry,
    canResumeDeletion: remote.canResumeDeletion,
    savePreferences,
    retry: readingSync.retry,
    erase: readingSync.erase,
    resumeAfterFailedDeletion: readingSync.resumeAfterFailedDeletion,
  };
}

export function useStoryRecords(storyId: string) {
  const { local } = useLocalRecords();
  const remote = useReadingSync();
  return {
    saved: desiredBookmarks(remote).some(
      (bookmark) =>
        bookmark.storyId === storyId && bookmark.targetId === "__story__",
    ),
    hasProgress: Boolean(
      local.anchors[storyId] ||
      remote.me?.progress.some((item) => item.storyId === storyId),
    ),
    ready: local.ready,
    animateOpening: allowsReadingMotion(local.preferences),
    paused: remote.paused,
    status: remote.status,
    notice: remote.notice,
    hasPendingWrites: remote.queue.length > 0,
    setBookmark: readingSync.setBookmark,
  };
}

const noInitialAnchors = initialAnchors(null);

export function useLibraryRecords() {
  const { local } = useLocalRecords();
  const snapshot = useReadingSync();
  const remote = useMemo(
    () => readingView(snapshot, noInitialAnchors),
    [snapshot],
  );
  const {
    bookmarks,
    recentAnchor,
    status,
    notice,
    epoch,
    hydrated,
    paused,
    canRetry,
  } = remote;
  return {
    anchors: local.anchors,
    remote: {
      bookmarks,
      recentAnchor,
      status,
      notice,
      epoch,
      hydrated,
      paused,
      canRetry,
    },
    retry: readingSync.retry,
    setBookmark: readingSync.setBookmark,
  };
}

const readerCommands = {
  retry: readingSync.retry,
  setBookmark: readingSync.setBookmark,
  prepareFeedbackSession: readingSync.prepareFeedbackSession,
  sendFeedback: readingSync.sendFeedback,
};

export function useReaderRecords(story: Story) {
  const { cache, local } = useLocalRecords(story);
  const remote = useReadingSync();
  const savePreferences = useSavePreferences(cache);
  const store = useMemo(
    () => ({
      savePreferences,
      saveLocalAnchor: (anchor: ReadingAnchor) =>
        readingSync.canWriteLocal() && cache.saveAnchor(anchor),
      syncAnchorOnExit: (anchor: ReadingAnchor) => {
        if (readingSync.canWriteLocal() && cache.saveAnchor(anchor))
          readingSync.syncAnchorOnExit(anchor, cache.owner());
      },
      completeAnchor: (anchor: ReadingAnchor) => {
        if (
          !readingSync.canWriteLocal() ||
          !cache.saveAnchor({ ...anchor, completed: true })
        )
          return false;
        return readingSync.completeAnchor(
          { ...anchor, completed: true },
          cache.owner(),
        );
      },
    }),
    [cache, savePreferences],
  );
  const initial = useMemo(
    () => initialAnchors(remote.initialProgress),
    [remote.initialProgress],
  );
  const view = useMemo(() => readingView(remote, initial), [remote, initial]);
  return { store, snapshot: local, sync: readerCommands, syncSnapshot: view };
}
