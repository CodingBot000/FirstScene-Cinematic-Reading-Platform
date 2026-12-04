"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import "./bookshelf-page-fade.css";

export const BeginBookshelfFade = createContext<
  (() => (() => void) | undefined) | null
>(null);

export function BookshelfPageFade({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const layer = useRef<HTMLDivElement>(null);
  const cover = useRef<{ from: string; timeout: number } | null>(null);

  const reveal = useCallback(() => {
    if (!cover.current) return;
    window.clearTimeout(cover.current.timeout);
    cover.current = null;
    if (layer.current) layer.current.dataset.phase = "revealing";
  }, []);

  useEffect(() => {
    if (cover.current && pathname !== cover.current.from) reveal();
  }, [pathname, reveal]);

  const begin = useCallback(() => {
    if (!layer.current) return;
    if (cover.current) window.clearTimeout(cover.current.timeout);
    const nextCover = {
      from: window.location.pathname,
      // Release the screen if navigation stalls or is interrupted.
      timeout: window.setTimeout(reveal, 5000),
    };
    cover.current = nextCover;
    layer.current.dataset.phase = "covering";
    return () => {
      if (cover.current === nextCover) reveal();
    };
  }, [reveal]);

  useEffect(
    () => () => {
      if (cover.current) window.clearTimeout(cover.current.timeout);
    },
    [],
  );

  return (
    <BeginBookshelfFade value={begin}>
      {children}
      <div
        ref={layer}
        className="bookshelf-page-fade"
        aria-hidden="true"
        onTransitionEnd={(event) => {
          if (
            event.propertyName === "opacity" &&
            event.currentTarget.dataset.phase === "revealing"
          )
            delete event.currentTarget.dataset.phase;
        }}
      />
    </BeginBookshelfFade>
  );
}
