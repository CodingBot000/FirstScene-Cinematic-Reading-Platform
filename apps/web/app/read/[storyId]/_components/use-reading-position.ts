import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReadingAnchor, Story } from "@firstscene/story-schema";
import type { ReadingPositionTracking } from "@firstscene/reader-react";
import { readBeatFragment } from "@firstscene/reader-core";
import { sameReadingPosition } from "../../../../lib/reading-cache";

export function useReadingPosition({
  storyId,
  scenes,
  ready,
  hydrated,
  writesPaused,
  initialAnchor,
  remoteInitial,
  saveLocalAnchor,
  syncAnchorOnExit,
  settingsOpen,
}: {
  storyId: Story["id"];
  scenes: Story["scenes"];
  ready: boolean;
  hydrated: boolean;
  writesPaused: boolean;
  initialAnchor: ReadingAnchor | null;
  remoteInitial: ReadingAnchor | undefined;
  saveLocalAnchor: (anchor: ReadingAnchor) => boolean;
  syncAnchorOnExit: (anchor: ReadingAnchor) => void;
  settingsOpen: boolean;
}) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [layoutAnchor, setLayoutAnchor] = useState<ReadingAnchor | null>(null);
  const [layoutRevision, setLayoutRevision] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const [entryChoice, setEntryChoice] = useState<"resume" | "restart" | null>(
    null,
  );
  const [resuming, setResuming] = useState(false);
  const [resumedAnchor, setResumedAnchor] = useState<ReadingAnchor | null>(
    null,
  );
  const settingsTarget = useRef<ReadingAnchor | null>(null);
  const latest = useRef<ReadingAnchor | null>(null);
  const firstVisible = useRef<ReadingAnchor | null>(null);
  const lastDeparture = useRef<ReadingAnchor | null>(null);
  const readerPath = "/read/" + storyId;

  const directEntry = ready && readBeatFragment(location.hash) !== undefined;
  const resumeCandidate =
    ready && !directEntry && entryChoice === null
      ? (initialAnchor ?? (interacted ? undefined : remoteInitial))
      : undefined;
  const savedPosition =
    resumedAnchor ??
    (directEntry ? (initialAnchor ?? remoteInitial) : undefined);
  const canRecord =
    ready &&
    (hydrated || interacted) &&
    !writesPaused &&
    !resumeCandidate &&
    !resuming;

  const record = useCallback(
    (anchor: ReadingAnchor, leaving = false) => {
      // The router can change the URL and scroll before the old reader unmounts.
      if (!canRecord || (!leaving && location.pathname !== readerPath)) return;
      const first = firstVisible.current;
      const firstBeatIsStartingPosition = savedPosition
        ? savedPosition.beatId === first?.beatId
        : first?.furthestOrdinal === 0;
      const visibleStart =
        readBeatFragment(location.hash) === undefined &&
        firstBeatIsStartingPosition
          ? first
          : savedPosition;
      const before = lastDeparture.current ?? visibleStart;
      const retainedLocalPosition =
        leaving &&
        !lastDeparture.current &&
        (entryChoice === "resume" || directEntry) &&
        initialAnchor &&
        !sameReadingPosition(initialAnchor, remoteInitial);
      if (
        before &&
        !retainedLocalPosition &&
        sameReadingPosition(before, anchor) &&
        before.furthestOrdinal >= anchor.furthestOrdinal
      )
        return;
      if (leaving) {
        lastDeparture.current = anchor;
        syncAnchorOnExit(anchor);
      } else {
        saveLocalAnchor(anchor);
      }
    },
    [
      canRecord,
      readerPath,
      savedPosition,
      directEntry,
      entryChoice,
      initialAnchor,
      remoteInitial,
      saveLocalAnchor,
      syncAnchorOnExit,
    ],
  );

  const onCheckpoint: ReadingPositionTracking["onCheckpoint"] = useCallback(
    (anchor, reason) => {
      if (location.pathname !== readerPath) return;
      firstVisible.current ??= anchor;
      if (reason === "beat")
        setSceneIndex(scenes.findIndex((scene) => scene.id === anchor.sceneId));
      record(anchor, reason === "pagehide");
    },
    [readerPath, record, scenes],
  );
  const tracking = useMemo(
    () => ({
      onPosition(anchor: ReadingAnchor) {
        if (location.pathname !== readerPath) return;
        latest.current = anchor;
        firstVisible.current ??= anchor;
      },
      onCheckpoint,
    }),
    [onCheckpoint, readerPath],
  );

  useEffect(() => {
    // Apply a beat crossed while the initial server lookup was pending.
    if (latest.current && firstVisible.current) record(latest.current);
  }, [record]);

  const leave = useCallback(() => {
    if (latest.current) record(latest.current, true);
  }, [record]);
  const leaveCurrent = useRef(leave);
  useLayoutEffect(() => {
    leaveCurrent.current = leave;
  }, [leave]);
  useLayoutEffect(() => () => leaveCurrent.current(), []);

  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => {
      history.scrollRestoration = previous;
    };
  }, []);
  useLayoutEffect(() => {
    if (resumeCandidate) return;
    const manual = () => {
      setInteracted(true);
      setResuming(false);
    };
    const key = (event: KeyboardEvent) => {
      if (
        [
          "ArrowDown",
          "ArrowUp",
          "PageDown",
          "PageUp",
          "Home",
          "End",
          " ",
        ].includes(event.key)
      )
        manual();
    };
    window.addEventListener("wheel", manual, { passive: true });
    window.addEventListener("touchmove", manual, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", manual);
      window.removeEventListener("touchmove", manual);
      window.removeEventListener("keydown", key);
    };
  }, [resumeCandidate]);

  const onLayoutRestored = useCallback(() => {
    if (resuming) {
      // Let the first measured frame after restoration establish the entry
      // position. Pixel rounding during the scroll is not reading progress.
      firstVisible.current = null;
      latest.current = null;
    }
    setResuming(false);
    if (!settingsOpen) setLayoutAnchor(null);
  }, [resuming, settingsOpen]);

  return {
    sceneIndex,
    layoutAnchor,
    layoutRevision,
    askingToResume: Boolean(resumeCandidate),
    chooseResume(resume: boolean) {
      if (!resumeCandidate) return;
      setEntryChoice(resume ? "resume" : "restart");
      latest.current = null;
      firstVisible.current = null;
      if (resume) {
        setResuming(true);
        setResumedAnchor(resumeCandidate);
        setLayoutAnchor(resumeCandidate);
        setLayoutRevision((value) => value + 1);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    },
    tracking,
    leave,
    onLayoutRestored,
    currentBeatId() {
      return latest.current?.beatId;
    },
    rememberSettingsPosition() {
      settingsTarget.current = latest.current;
      setLayoutAnchor(latest.current);
    },
    clearSettingsPosition() {
      setLayoutAnchor(null);
    },
    restoreSettingsPosition() {
      if (!settingsTarget.current) return;
      setLayoutAnchor(settingsTarget.current);
      setLayoutRevision((value) => value + 1);
    },
  };
}
