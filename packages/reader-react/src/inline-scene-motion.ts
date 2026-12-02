import { useLayoutEffect } from "react";
import type { RefObject } from "react";
import { slideScene } from "./scene-slide.js";
import type { SlideDirection } from "./scene-slide.js";

export function useInlineSceneMotion(
  root: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  useLayoutEffect(() => {
    const reader = root.current;
    if (!enabled || !reader || typeof IntersectionObserver === "undefined")
      return;

    const scenes = Array.from(
      reader.querySelectorAll<HTMLElement>(
        ".fs-reader-mobile-image[data-scene-slide]",
      ),
    ).flatMap((lead) => {
      const caption = lead.parentElement?.querySelector<HTMLElement>("h2");
      return caption ? [{ lead, caption }] : [];
    });
    const visible = new Set<Element>();
    const playedWhileVisible = new Set<HTMLElement>();
    let position = scrollY;
    let direction: SlideDirection | undefined;
    let stop: (() => void) | undefined;
    function playVisibleScenes(animate: boolean) {
      for (const { lead, caption } of scenes) {
        if (!visible.has(lead) || !visible.has(caption)) {
          playedWhileVisible.delete(lead);
          continue;
        }
        if (playedWhileVisible.has(lead)) continue;
        const picture = lead.querySelector<HTMLElement>("picture");
        if (!picture?.querySelector("img")) continue;

        playedWhileVisible.add(lead);
        if (!animate || !direction) continue;
        stop?.();
        stop = slideScene(picture, caption, direction);
      }
    }
    const onLoad = () => playVisibleScenes(true);
    const observer = new IntersectionObserver(
      (entries) => {
        const scrolled = scrollY !== position;
        if (scrolled) {
          direction = scrollY > position ? "forward" : "backward";
          position = scrollY;
        }
        for (const entry of entries)
          if (entry.intersectionRatio >= 0.25) visible.add(entry.target);
          else visible.delete(entry.target);
        playVisibleScenes(scrolled);
      },
      { rootMargin: "-72px 0px -20px", threshold: 0.25 },
    );
    for (const { lead, caption } of scenes) {
      observer.observe(lead);
      observer.observe(caption);
      lead.addEventListener("load", onLoad, true);
    }
    return () => {
      observer.disconnect();
      stop?.();
      for (const { lead } of scenes)
        lead.removeEventListener("load", onLoad, true);
    };
  }, [root, enabled]);
}
