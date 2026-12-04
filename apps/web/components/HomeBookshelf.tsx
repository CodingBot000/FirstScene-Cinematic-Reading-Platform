"use client";

import { useContext, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { BookshelfCover } from "../lib/graphics/home-bookshelf";
import { reducedMotionMedia } from "../lib/motion-policy";
import { BeginBookshelfFade } from "./BookshelfPageFade";
import "./home-bookshelf.css";

export function HomeBookshelf({
  covers,
  tone,
}: {
  covers: readonly BookshelfCover[];
  tone: "classics" | "upcoming";
}) {
  return (
    <div className="home-bookshelf-rows" data-bookshelf={tone}>
      <BookshelfRow covers={covers.slice(0, 4)} row={1} />
      <BookshelfRow covers={covers.slice(4, 8)} row={2} />
    </div>
  );
}

function BookshelfRow({
  covers,
  row,
}: {
  covers: readonly BookshelfCover[];
  row: 1 | 2;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();
  const beginFade = useContext(BeginBookshelfFade);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !covers.length) return;
    const motion = window.matchMedia(reducedMotionMedia);
    let loading: AbortController | undefined;
    let cancelFade: (() => void) | undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || loading || motion.matches) return;
        const controller = new AbortController();
        loading = controller;
        observer.disconnect();
        void import("../lib/graphics/home-bookshelf")
          .then(({ mountBookshelf }) => {
            if (!controller.signal.aborted)
              return mountBookshelf(
                canvas,
                covers,
                controller.signal,
                (href) => {
                  cancelFade = undefined;
                  router.push(href);
                },
                (href) => router.prefetch(href),
                () => {
                  cancelFade = beginFade?.();
                },
              );
          })
          .catch(() => {
            if (!controller.signal.aborted)
              canvas.dataset.renderer = "fallback";
          });
      },
      { rootMargin: "200px 0px" },
    );

    function configure() {
      observer.disconnect();
      loading?.abort();
      cancelFade?.();
      cancelFade = undefined;
      loading = undefined;
      if (canvas) {
        canvas.dataset.renderer = "static";
        if (!motion.matches) observer.observe(canvas);
      }
    }

    configure();
    motion.addEventListener("change", configure);
    return () => {
      observer.disconnect();
      loading?.abort();
      cancelFade?.();
      motion.removeEventListener("change", configure);
    };
  }, [beginFade, covers, router]);

  if (!covers.length) return null;
  return (
    <div className="home-bookshelf" data-bookshelf-row={row}>
      <canvas ref={canvasRef} data-renderer="static" aria-hidden="true" />
      <div className="home-bookshelf-still">
        {covers.map(({ src, title, author, href, anchor, linkLabel }) => {
          const cover = (
            <img src={src} alt="" loading="lazy" decoding="async" />
          );
          return anchor ? (
            <article key={src} aria-labelledby={anchor}>
              <h3 id={anchor} tabIndex={-1}>
                {title}
              </h3>
              <a href={href} aria-label={linkLabel ?? title}>
                {cover}
              </a>
            </article>
          ) : (
            <div key={src}>
              <Link
                href={href}
                prefetch={false}
                aria-label={linkLabel ?? `${title}, ${author} 작품 소개`}
              >
                {cover}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
