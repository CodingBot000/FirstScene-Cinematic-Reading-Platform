"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  canonicalFilters,
  parseDiscoverySearch,
  selectAvailability,
  selectGenre,
  serializeDiscoverySearch,
  type Availability,
  type DiscoveryFilters,
  type DiscoveryMood,
} from "../lib/discovery-model";

const urlChanged = "firstscene:discovery-url";
const currentSearch = () => window.location.search;

function subscribeSearch(notify: () => void) {
  window.addEventListener(urlChanged, notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener(urlChanged, notify);
    window.removeEventListener("popstate", notify);
  };
}

export function useDiscoveryQuery(initial: DiscoveryFilters) {
  const searchParams = useSyncExternalStore(
    subscribeSearch,
    currentSearch,
    () => serializeDiscoverySearch(initial),
  );
  const [draft, setDraft] = useState<{
    search: string;
    value: string;
    composing: boolean;
  } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const composing = useRef(false);
  const cancel = useCallback(() => {
    window.clearTimeout(timer.current);
    composing.current = false;
    setDraft(null);
  }, []);

  useEffect(() => {
    const followCatalogLink = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (
        !link ||
        link.target ||
        link.hasAttribute("download") ||
        link.origin !== window.location.origin
      )
        return;

      if (link.pathname !== "/discover") {
        // A delayed history update can interrupt an App Router navigation.
        window.clearTimeout(timer.current);
        return;
      }
      if (link.hash) return;

      event.preventDefault();
      // A link to the current URL must still cancel a pending query.
      cancel();
      if (link.href !== window.location.href)
        window.history.pushState(null, "", link.href);
      window.dispatchEvent(new Event(urlChanged));
      window.scrollTo(0, 0);
    };
    document.addEventListener("click", followCatalogLink, true);
    window.addEventListener("popstate", cancel);
    return () => {
      window.clearTimeout(timer.current);
      document.removeEventListener("click", followCatalogLink, true);
      window.removeEventListener("popstate", cancel);
    };
  }, [cancel]);

  const commit = useCallback((filters: DiscoveryFilters) => {
    window.clearTimeout(timer.current);
    const href = "/discover" + serializeDiscoverySearch(filters);
    if (window.location.pathname + currentSearch() !== href) {
      window.history.replaceState(null, "", href);
      window.dispatchEvent(new Event(urlChanged));
    }
    setDraft(null);
  }, []);

  const search = useCallback(
    (value: string) => {
      window.clearTimeout(timer.current);
      const baseSearch = currentSearch();
      setDraft({ search: baseSearch, value, composing: composing.current });
      if (composing.current) return;
      timer.current = window.setTimeout(() => {
        if (
          window.location.pathname === "/discover" &&
          currentSearch() === baseSearch
        )
          commit({ ...parseDiscoverySearch(baseSearch), q: value });
      }, 200);
    },
    [commit],
  );

  const committed = parseDiscoverySearch(searchParams);
  const pending = draft?.search === searchParams ? draft : null;
  const filters =
    pending && !pending.composing
      ? { ...committed, q: pending.value }
      : committed;

  function update(change: (current: DiscoveryFilters) => DiscoveryFilters) {
    const baseSearch = currentSearch();
    const current = parseDiscoverySearch(baseSearch);
    const q =
      !composing.current && draft?.search === baseSearch
        ? draft.value
        : current.q;
    commit(change({ ...current, q }));
  }

  return {
    filters,
    query: pending?.value ?? committed.q,
    search,
    compositionStart: () => {
      composing.current = true;
      window.clearTimeout(timer.current);
    },
    compositionEnd: (value: string) => {
      if (!composing.current) return;
      composing.current = false;
      search(value);
    },
    submit: () => {
      if (!composing.current) update((current) => current);
    },
    mood: (mood: DiscoveryMood) => update((current) => ({ ...current, mood })),
    status: (status: Availability) =>
      update((current) => selectAvailability(current, status)),
    genre: (genre: string) => update((current) => selectGenre(current, genre)),
    reset: () => {
      cancel();
      commit(canonicalFilters({}));
    },
  };
}
