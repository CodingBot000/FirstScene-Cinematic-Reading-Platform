import { compatibleContentHashes } from "@firstscene/story-schema/content-compatibility";
import type {
  Story,
  ReadingAnchor,
  ReaderPrefs,
} from "@firstscene/story-schema";
import { readBeatFragment, restoreAnchor } from "@firstscene/reader-core";
import {
  readPreferenceIntent,
  intentInScope,
  decodeReset,
  decodeDurable,
  RESET_KEY,
  SYNC_KEY,
  PREFERENCES_INTENT_KEY,
} from "./outbox";
import {
  LOCAL_CACHE_KEY,
  defaultPreferences,
  validAnchor,
  validPreferences,
  emptyCache,
  decodeCache,
  readCache,
  sameReadingPosition,
  writeCache,
} from "../../lib/reading-cache";
import type { StoragePort } from "../../lib/reading-cache";
import { prefsFromDto } from "./selectors";
let documentOwner: string | undefined;
export function readingDocumentOwner() {
  return (documentOwner ??= crypto.randomUUID());
}
export type ReaderSnapshot = {
  anchors: Readonly<Record<string, ReadingAnchor>>;
  ready: boolean;
  preferences: ReaderPrefs;
  usesDefaultFontSize: boolean;
  initialAnchor: ReadingAnchor | null;
  storageError: boolean;
  notice: string | null;
};
export const serverSnapshot: ReaderSnapshot = {
  anchors: {},
  ready: false,
  preferences: { ...defaultPreferences, mode: "plain" },
  usesDefaultFontSize: true,
  initialAnchor: null,
  storageError: false,
  notice: null,
};
export function createReaderStore(
  story?: Story,
  storageProvider: () => StoragePort = () => localStorage,
  environment = {
    foreground: () =>
      typeof document === "undefined" || document.visibilityState !== "hidden",
    owner: readingDocumentOwner,
  },
) {
  let cache = emptyCache();
  let snapshot = serverSnapshot;
  let initialized = false;
  const usesDefaultFontSize = () =>
    cache.usesDefaultFontSize &&
    cache.preferences.fontSize === defaultPreferences.fontSize;
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const listener of listeners) listener();
  };
  function overlayPreferenceIntent() {
    const storage = storageProvider();
    const intent = readPreferenceIntent(storage);
    const reset = decodeReset(storage.getItem(RESET_KEY));
    if (
      !intent ||
      ["deleted", "deleting", "failed"].includes(reset.phase) ||
      !intentInScope(intent, reset.id, cache.sessionEpoch)
    )
      return;
    const shared = decodeDurable(storage.getItem(SYNC_KEY), reset.id);
    if (intent.pending.changedAt <= (shared?.settled.preferences ?? -1)) return;
    const body = intent.pending.body;
    if ("fontSize" in body) cache.preferences = prefsFromDto(body);
  }
  function load() {
    let notice: string | null;
    let error = false;
    try {
      const decoded = readCache(storageProvider());
      cache = decoded.cache;
      overlayPreferenceIntent();
      notice = decoded.notice;
    } catch {
      error = true;
      notice =
        "임시 기록을 읽지 못했어요. 현재 화면에서는 계속 읽을 수 있어요.";
    }
    let anchor = story ? (cache.anchors[story.id] ?? null) : null;
    if (anchor && story) {
      const resolved = restoreAnchor(story, anchor);
      if (
        !compatibleContentHashes(
          story.id,
          story.version,
          anchor.contentHash,
          story.contentHash,
        ) ||
        anchor.contentVersion !== story.version ||
        resolved.reason !== "exact"
      )
        notice = "이야기가 갱신되어 가까운 위치에서 이어 읽어요.";
      anchor = resolved.anchor;
    }
    const linked =
      typeof location === "undefined"
        ? undefined
        : readBeatFragment(location.hash);
    if (story && linked !== undefined) {
      if (
        !story.scenes.some((scene) =>
          scene.beats.some((beat) => beat.id === linked),
        )
      ) {
        notice = "이 문장 위치를 찾지 못해 첫 장면을 표시해요.";
        anchor = null;
      }
    }
    snapshot = {
      anchors: cache.anchors,
      ready: true,
      preferences: cache.preferences,
      usesDefaultFontSize: usesDefaultFontSize(),
      initialAnchor: anchor,
      storageError: error,
      notice,
    };
    initialized = true;
  }
  function write() {
    try {
      writeCache(storageProvider(), cache);
      return true;
    } catch {
      return false;
    }
  }
  function refreshForWrite() {
    try {
      const raw = storageProvider().getItem(LOCAL_CACHE_KEY);
      if (raw === null && snapshot.storageError) return;
      cache = decodeCache(raw).cache;
      overlayPreferenceIntent();
    } catch {
      /* Keep the current in-memory selections when storage is unavailable. */
    }
  }
  function saveAnchor(anchor: ReadingAnchor) {
    if (!validAnchor(anchor)) return false;
    if (!initialized) load();
    refreshForWrite();
    const owner = environment.owner();
    if (
      !environment.foreground() &&
      cache.anchorOwners[anchor.storyId] &&
      cache.anchorOwners[anchor.storyId] !== owner
    )
      return false;
    const previous = cache.anchors[anchor.storyId];
    if (
      previous &&
      previous.contentVersion === anchor.contentVersion &&
      compatibleContentHashes(
        anchor.storyId,
        anchor.contentVersion,
        previous.contentHash,
        anchor.contentHash,
      )
    )
      anchor = {
        ...anchor,
        furthestOrdinal: Math.max(
          previous.furthestOrdinal,
          anchor.furthestOrdinal,
        ),
        completed: previous.completed || anchor.completed,
      };
    if (
      previous &&
      sameReadingPosition(previous, anchor) &&
      previous.furthestOrdinal === anchor.furthestOrdinal &&
      previous.completed === anchor.completed &&
      cache.anchorOwners[anchor.storyId] === owner &&
      !snapshot.storageError
    )
      return true;
    const departures = { ...cache.departures };
    const pending = departures[anchor.storyId];
    if (pending?.ownerId && pending.ownerId !== owner)
      delete departures[anchor.storyId];
    cache = {
      ...cache,
      anchors: { ...cache.anchors, [anchor.storyId]: anchor },
      anchorOwners: { ...cache.anchorOwners, [anchor.storyId]: owner },
      departures,
    };
    const saved = write();
    snapshot = {
      ...snapshot,
      anchors: cache.anchors,
      storageError: !saved,
      notice: saved
        ? snapshot.storageError
          ? null
          : snapshot.notice
        : "이 브라우저에 임시 저장을 사용할 수 없어요. 현재 화면의 선택만 유지돼요.",
    };
    notify();
    return true;
  }
  function savePreferences(
    preferences: ReaderPrefs,
    defaultFontSizeSelected?: boolean,
  ) {
    if (!validPreferences(preferences)) throw new Error("PREFERENCES_INVALID");
    if (!initialized) load();
    refreshForWrite();
    cache = {
      ...cache,
      preferences: { ...preferences },
      usesDefaultFontSize:
        (defaultFontSizeSelected ?? cache.usesDefaultFontSize) &&
        preferences.fontSize === defaultPreferences.fontSize,
    };
    const saved = write();
    snapshot = {
      ...snapshot,
      preferences: cache.preferences,
      usesDefaultFontSize: usesDefaultFontSize(),
      storageError: !saved,
      notice: saved
        ? null
        : "이 브라우저에 임시 저장을 사용할 수 없어요. 현재 화면의 선택만 유지돼요.",
    };
    notify();
    if (saved && typeof window !== "undefined")
      window.dispatchEvent(new Event("firstscene:preferences"));
  }
  function onExternal() {
    if (!initialized) return;
    try {
      const raw = storageProvider().getItem(LOCAL_CACHE_KEY);
      if (raw === null && snapshot.storageError) return;
      const next = decodeCache(raw);
      cache = next.cache;
      overlayPreferenceIntent();
      const preferencesChanged =
        JSON.stringify(snapshot.preferences) !==
        JSON.stringify(cache.preferences);
      const defaultSize = usesDefaultFontSize();
      if (
        preferencesChanged ||
        snapshot.usesDefaultFontSize !== defaultSize ||
        JSON.stringify(snapshot.anchors) !== JSON.stringify(cache.anchors)
      ) {
        snapshot = {
          ...snapshot,
          preferences: preferencesChanged
            ? cache.preferences
            : snapshot.preferences,
          usesDefaultFontSize: defaultSize,
          anchors: cache.anchors,
          notice: next.notice,
        };
        notify();
      }
    } catch {
      /* Do not replace an active reader from an invalid external storage event. */
    }
  }
  function onHashChange() {
    if (!initialized || !story) return;
    const id = readBeatFragment(location.hash);
    const invalid =
      id !== undefined &&
      !story.scenes.some((scene) => scene.beats.some((beat) => beat.id === id));
    const message = "이 문장 위치를 찾지 못해 첫 장면을 표시해요.";
    if (invalid || snapshot.notice === message) {
      snapshot = { ...snapshot, notice: invalid ? message : null };
      notify();
    }
  }
  function onErased() {
    cache = emptyCache();
    snapshot = {
      ...serverSnapshot,
      ready: true,
      preferences: cache.preferences,
      anchors: {},
      notice: null,
    };
    notify();
  }
  return {
    getSnapshot: () => {
      if (!initialized) load();
      return snapshot;
    },
    getServerSnapshot: () => serverSnapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      if (typeof window !== "undefined") {
        const storage = (event: StorageEvent) => {
          if (event.key === LOCAL_CACHE_KEY) {
            if (event.newValue === null) onErased();
            else onExternal();
          } else if (
            [PREFERENCES_INTENT_KEY, SYNC_KEY].includes(event.key ?? "")
          )
            onExternal();
        };
        window.addEventListener("storage", storage);
        window.addEventListener("firstscene:preferences", onExternal);
        window.addEventListener("hashchange", onHashChange);
        window.addEventListener("firstscene:records-erased", onErased);
        return () => {
          listeners.delete(listener);
          window.removeEventListener("storage", storage);
          window.removeEventListener("firstscene:preferences", onExternal);
          window.removeEventListener("hashchange", onHashChange);
          window.removeEventListener("firstscene:records-erased", onErased);
        };
      }
      return () => {
        listeners.delete(listener);
      };
    },
    saveAnchor,
    savePreferences,
    owner: environment.owner,
  };
}
