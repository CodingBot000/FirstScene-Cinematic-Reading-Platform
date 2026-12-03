import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { RefObject } from "react";
import type {
  Story,
  ReadingAnchor,
  ReaderPrefs,
} from "@firstscene/story-schema";
import {
  anchorFromLayout,
  readBeatFragment,
  restoreAnchor,
  scrollTopForAnchor,
  storyBeats,
} from "@firstscene/reader-core";
import type { BeatRect } from "@firstscene/reader-core";

export const playedByContent = new Map<string, Set<string>>();

export type ReadingPositionTracking = {
  onPosition: (anchor: ReadingAnchor) => void;
  onCheckpoint: (
    anchor: ReadingAnchor,
    reason: "beat" | "hidden" | "pagehide",
  ) => void;
};

export type ReadingFrame = (
  anchor: ReadingAnchor,
  anchorY: number,
  layout: readonly BeatRect[],
  ready: boolean,
  allowReplay: boolean,
) => void;

type ReadingLayoutOptions = {
  root: RefObject<HTMLDivElement | null>;
  story: Story;
  initialAnchor: ReadingAnchor | null | undefined;
  layoutAnchor: ReadingAnchor | null | undefined;
  layoutRevision: number;
  onLayoutRestored: (() => void) | undefined;
  onAnchorChange: ((anchor: ReadingAnchor) => void) | undefined;
  positionTracking: ReadingPositionTracking | undefined;
  preferences: ReaderPrefs;
  mobile: boolean;
  onReadingFrame: ReadingFrame | undefined;
};

export function useReadingLayout({
  root,
  story,
  initialAnchor,
  layoutAnchor,
  layoutRevision,
  onLayoutRestored,
  onAnchorChange,
  positionTracking,
  preferences,
  mobile,
  onReadingFrame,
}: ReadingLayoutOptions) {
  const layout = useRef<BeatRect[]>([]),
    latest = useRef<ReadingAnchor | null>(null),
    callbacks = useRef({
      onAnchorChange,
      positionTracking,
      onReadingFrame,
      onLayoutRestored,
    }),
    bootDone = useRef(false),
    manualNavigation = useRef(0),
    suppressNextTransition = useRef(true),
    pendingLayoutAnchor = useRef<{
      anchor: ReadingAnchor;
      epoch: number;
    } | null>(null);
  const firstScene = story.scenes[0]!,
    firstBeat = firstScene.beats[0]!;
  const [state, setState] = useState({
    beatId: firstBeat.id,
    sceneId: firstScene.id,
    previousSceneId: firstScene.id,
    animateScene: false,
  });
  const measure = useCallback(() => {
    if (!root.current) return;
    layout.current = Array.from(
      root.current.querySelectorAll<HTMLElement>("[data-beat]"),
    ).map((element, ordinal) => {
      const rect = element.getBoundingClientRect();
      return {
        id: element.id,
        top: rect.top + scrollY,
        bottom: rect.bottom + scrollY,
        ordinal,
      };
    });
  }, [root]);
  const trackPosition = useCallback((anchor: ReadingAnchor) => {
    latest.current = anchor;
    if (bootDone.current)
      callbacks.current.positionTracking?.onPosition(anchor);
  }, []);
  const restore = useCallback(
    (anchor: ReadingAnchor) => {
      suppressNextTransition.current = true;
      measure();
      const resolved = restoreAnchor(story, anchor);
      const rect = layout.current.find((r) => r.id === resolved.anchor.beatId);
      if (rect) {
        scrollTo({
          top: scrollTopForAnchor(
            rect,
            resolved.anchor.fraction,
            innerHeight,
            document.documentElement.scrollHeight,
          ),
          behavior: "instant",
        });
        trackPosition(resolved.anchor);
        if (bootDone.current)
          callbacks.current.onAnchorChange?.(resolved.anchor);
      }
    },
    [measure, story, trackPosition],
  );
  useLayoutEffect(() => {
    callbacks.current = {
      onAnchorChange,
      positionTracking,
      onReadingFrame,
      onLayoutRestored,
    };
  }, [onAnchorChange, positionTracking, onReadingFrame, onLayoutRestored]);
  // Repaint a re-enabled effect at the restored position before the next scroll.
  useLayoutEffect(() => {
    if (latest.current)
      onReadingFrame?.(
        latest.current,
        scrollY + innerHeight * 0.42,
        layout.current,
        bootDone.current,
        false,
      );
  }, [onReadingFrame]);
  useEffect(() => {
    const all = storyBeats(story);
    let frame = 0,
      lastNotify = 0;
    let lastNotifiedBeat = "";
    let disposed = false;
    function update() {
      frame = 0;
      if (!layout.current.length) measure();
      const anchorY = scrollY + innerHeight * 0.42;
      const anchor = anchorFromLayout(
        story,
        layout.current,
        anchorY,
        latest.current ?? undefined,
      );
      const beatChanged = lastNotifiedBeat !== anchor.beatId;
      trackPosition(anchor);
      const animateScene = bootDone.current && !suppressNextTransition.current;
      suppressNextTransition.current = false;
      setState((old) =>
        old.beatId === anchor.beatId
          ? old
          : {
              beatId: anchor.beatId,
              sceneId: anchor.sceneId,
              previousSceneId:
                old.sceneId === anchor.sceneId
                  ? old.previousSceneId
                  : old.sceneId,
              animateScene:
                old.sceneId === anchor.sceneId
                  ? old.animateScene
                  : animateScene,
            },
      );
      if (!bootDone.current) return;
      const { onAnchorChange, positionTracking, onReadingFrame } =
        callbacks.current;
      onReadingFrame?.(anchor, anchorY, layout.current, true, animateScene);
      if (beatChanged) {
        lastNotifiedBeat = anchor.beatId;
        positionTracking?.onCheckpoint(anchor, "beat");
      }
      if (
        onAnchorChange &&
        (beatChanged || performance.now() - lastNotify > 200)
      ) {
        lastNotify = performance.now();
        onAnchorChange(anchor);
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      schedule();
    };
    const checkpoint = (reason: "hidden" | "pagehide") => {
      if (!bootDone.current) return;
      const pending = pendingLayoutAnchor.current;
      let anchor: ReadingAnchor;
      if (pending?.epoch === manualNavigation.current) {
        anchor = pending.anchor;
      } else {
        measure();
        anchor = anchorFromLayout(
          story,
          layout.current,
          scrollY + innerHeight * 0.42,
          latest.current ?? undefined,
        );
      }
      trackPosition(anchor);
      callbacks.current.onAnchorChange?.(anchor);
      callbacks.current.positionTracking?.onCheckpoint(anchor, reason);
    };
    const onPageHide = () => checkpoint("pagehide");
    const onVisibility = () => {
      if (document.visibilityState === "hidden") checkpoint("hidden");
    };
    const manual = () => {
      pendingLayoutAnchor.current = null;
      manualNavigation.current++;
      bootDone.current = true;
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
        ].includes(event.key) &&
        !(event.target instanceof HTMLInputElement)
      )
        manual();
    };
    const onHashChange = () => {
      const id = readBeatFragment(location.hash);
      if (id === undefined) return;
      const entry = all.find((item) => item.beat.id === id) ?? all[0]!;
      manualNavigation.current++;
      bootDone.current = true;
      playedByContent.get(story.contentHash)?.add(entry.beat.id);
      restore({
        storyId: story.id,
        contentVersion: story.version,
        contentHash: story.contentHash,
        sceneId: entry.scene.id,
        beatId: entry.beat.id,
        fraction: 0,
        furthestOrdinal: Math.max(
          entry.ordinal,
          latest.current?.furthestOrdinal ?? 0,
        ),
        completed: latest.current?.completed ?? false,
      });
      schedule();
    };
    const observer = new ResizeObserver(remeasure);
    const dispose = () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("resize", remeasure);
      removeEventListener("wheel", manual);
      removeEventListener("touchmove", manual);
      removeEventListener("keydown", key);
      removeEventListener("pagehide", onPageHide);
      removeEventListener("hashchange", onHashChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    try {
      addEventListener("scroll", schedule, { passive: true });
      addEventListener("resize", remeasure);
      addEventListener("wheel", manual, { passive: true });
      addEventListener("touchmove", manual, { passive: true });
      addEventListener("keydown", key);
      addEventListener("pagehide", onPageHide);
      addEventListener("hashchange", onHashChange);
      document.addEventListener("visibilitychange", onVisibility);
      if (root.current) observer.observe(root.current);
      const epoch = manualNavigation.current;
      let saved = initialAnchor;
      const hash = readBeatFragment(location.hash);
      const linked = all.find((entry) => entry.beat.id === hash);
      if (hash !== undefined && !linked) saved = null;
      if (linked)
        saved = {
          storyId: story.id,
          contentVersion: story.version,
          contentHash: story.contentHash,
          sceneId: linked.scene.id,
          beatId: linked.beat.id,
          fraction: 0,
          furthestOrdinal: Math.max(
            linked.ordinal,
            saved?.furthestOrdinal ?? 0,
          ),
          completed: saved?.completed ?? false,
        };
      let played = playedByContent.get(story.contentHash);
      if (!played) {
        played = new Set();
        playedByContent.set(story.contentHash, played);
        if (playedByContent.size > 8)
          playedByContent.delete(playedByContent.keys().next().value!);
      }
      played.add(saved?.beatId ?? firstBeat.id);
      Promise.resolve(document.fonts?.ready)
        .catch(() => {})
        .then(() => {
          if (disposed) return;
          measure();
          suppressNextTransition.current = true;
          const pending = pendingLayoutAnchor.current;
          const target =
            pending && pending.epoch === manualNavigation.current
              ? pending.anchor
              : saved;
          if (manualNavigation.current === epoch && target) restore(target);
          bootDone.current = true;
          if (target && manualNavigation.current === epoch) {
            callbacks.current.onAnchorChange?.(target);
            if (pending?.anchor === target) {
              pendingLayoutAnchor.current = null;
              callbacks.current.onLayoutRestored?.();
            }
          }
          schedule();
        });
    } catch (error) {
      // React only runs a cleanup after this effect successfully returns it.
      dispose();
      throw error;
    }
    return () => {
      try {
        if (bootDone.current && latest.current)
          callbacks.current.onAnchorChange?.(latest.current);
      } finally {
        dispose();
      }
    };
    // A late persistence response must not move an already-active reader.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story, measure, restore, firstBeat.id, trackPosition, root]);
  useLayoutEffect(() => {
    const anchor = layoutAnchor ?? latest.current;
    if (layoutAnchor && !bootDone.current) {
      pendingLayoutAnchor.current = {
        anchor: layoutAnchor,
        epoch: manualNavigation.current,
      };
      return;
    }
    if (anchor && bootDone.current) {
      const epoch = manualNavigation.current;
      pendingLayoutAnchor.current = { anchor, epoch };
      let settledFrame = 0;
      const frame = requestAnimationFrame(() => {
        if (manualNavigation.current === epoch) {
          restore(anchor);
          onLayoutRestored?.();
          settledFrame = requestAnimationFrame(() => {
            pendingLayoutAnchor.current = null;
          });
        }
      });
      return () => {
        cancelAnimationFrame(frame);
        cancelAnimationFrame(settledFrame);
        pendingLayoutAnchor.current = null;
      };
    }
    // The captured value is applied only with a layout change; clearing it on dialog close must not cancel the pending restoration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferences.fontSize, preferences.mode, mobile, restore, layoutRevision]);
  return { state, firstScene };
}
