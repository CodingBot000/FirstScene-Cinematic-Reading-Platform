"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { BookshelfCover } from "../lib/graphics/home-bookshelf";
import { reducedMotionMedia } from "../lib/motion-policy";
import "./home-bookshelf.css";

export function HomeBookshelf({
  covers,
  tone,
}: {
  covers: readonly BookshelfCover[];
  tone: "classics" | "upcoming";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !covers.length) return;
    const motion = window.matchMedia(reducedMotionMedia);
    let loading: AbortController | undefined;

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
                  router.push(href);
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
      motion.removeEventListener("change", configure);
    };
  }, [covers, router]);

  if (!covers.length) return null;
  return (
    <div className="home-bookshelf" data-bookshelf={tone} aria-hidden="true">
      <canvas ref={canvasRef} data-renderer="static" />
      <div className="home-bookshelf-still">
        {covers.map(({ src }) => (
          <img key={src} src={src} alt="" loading="lazy" decoding="async" />
        ))}
      </div>
    </div>
  );
}
