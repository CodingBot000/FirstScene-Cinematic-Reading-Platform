import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ReadingAnchor, Story } from "@firstscene/story-schema";

export function useReadingPosition({
  scenes,
  ready,
  hydrated,
  writesPaused,
  remoteInitial,
  saveAnchor,
  settingsOpen,
}: {
  scenes: Story["scenes"];
  ready: boolean;
  hydrated: boolean;
  writesPaused: boolean;
  remoteInitial: ReadingAnchor | undefined;
  saveAnchor: (anchor: ReadingAnchor) => void;
  settingsOpen: boolean;
}) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [layoutAnchor, setLayoutAnchor] = useState<ReadingAnchor | null>(null);
  const [layoutRevision, setLayoutRevision] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const [remoteRestored, setRemoteRestored] = useState(false);
  const settingsTarget = useRef<ReadingAnchor | null>(null);
  const latest = useRef<ReadingAnchor | null>(null);

  useEffect(() => {
    if (
      hydrated &&
      !writesPaused &&
      latest.current &&
      (!remoteInitial || interacted)
    )
      saveAnchor(latest.current);
  }, [hydrated, remoteInitial, interacted, saveAnchor, writesPaused]);

  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const manual = () => setInteracted(true);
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
      history.scrollRestoration = previous;
      window.removeEventListener("wheel", manual);
      window.removeEventListener("touchmove", manual);
      window.removeEventListener("keydown", key);
    };
  }, []);

  const onAnchorChange = useCallback(
    (anchor: ReadingAnchor) => {
      latest.current = anchor;
      if (ready && hydrated && !writesPaused) saveAnchor(anchor);
      const index = scenes.findIndex((scene) => scene.id === anchor.sceneId);
      setSceneIndex((old) => (old === index ? old : index));
    },
    [scenes, saveAnchor, ready, hydrated, writesPaused],
  );
  const onLayoutRestored = useCallback(() => {
    setRemoteRestored(true);
    if (!settingsOpen) setLayoutAnchor(null);
  }, [settingsOpen]);

  const initialServerLayout =
    ready && !remoteRestored && !interacted && !location.hash
      ? remoteInitial
      : null;
  return {
    sceneIndex,
    layoutAnchor: layoutAnchor ?? initialServerLayout ?? null,
    layoutRevision: layoutRevision + (hydrated && remoteInitial ? 1 : 0),
    onAnchorChange,
    onLayoutRestored,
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
