"use client";

import { useEffect, useRef } from "react";
import { reducedMotionMedia } from "../lib/motion-policy";
import "./landing-wordmark-motion.css";

export function LandingWordmarkMotion({ text }: { text: string }) {
  const wordmarkRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wordmark = wordmarkRef.current;
    if (!wordmark) return;

    const reducedMotion = window.matchMedia(reducedMotionMedia);
    const navigation = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    let playEntrance =
      !reducedMotion.matches && navigation?.type !== "back_forward";
    let disposed = false;
    let stop: (() => void) | undefined;

    const configure = () => {
      if (reducedMotion.matches) {
        playEntrance = false;
        stop?.();
        stop = undefined;
        return;
      }

      void import("../lib/landing-wordmark-motion")
        .then(({ mountLandingWordmarkMotion }) => {
          if (disposed || reducedMotion.matches || stop) return;
          stop = mountLandingWordmarkMotion(
            wordmark,
            playEntrance && !location.hash && window.scrollY <= 1,
          );
          playEntrance = false;
        })
        .catch(() => {
          // The server-rendered text remains usable if motion cannot load.
        });
    };

    configure();
    reducedMotion.addEventListener("change", configure);
    return () => {
      disposed = true;
      reducedMotion.removeEventListener("change", configure);
      stop?.();
    };
  }, []);

  return (
    <span
      ref={wordmarkRef}
      className="landing-wordmark-motion"
      aria-hidden="true"
    >
      {Array.from(text, (letter, index) => (
        <span key={index} data-wordmark-letter>
          {letter}
        </span>
      ))}
      <span className="wordmark-dot">.</span>
    </span>
  );
}
