import { gsap } from "gsap";
import type { ActiveTextEffectPlan } from "@firstscene/reader-core";

type Timeline = ReturnType<typeof gsap.timeline>;
type Motion = (
  timeline: Timeline,
  overlay: HTMLElement,
  parts: HTMLElement[],
  seconds: number,
  plan: ActiveTextEffectPlan,
  replay: boolean,
) => void;

function staggerWithin(count: number, seconds: number, duration: number) {
  return count > 1 ? (seconds - duration) / (count - 1) : 0;
}

function addGlow(timeline: Timeline, overlay: HTMLElement, seconds: number) {
  const color = getComputedStyle(overlay).color;
  timeline.fromTo(
    overlay,
    { textShadow: `0 0 12px ${color}` },
    { textShadow: `0 0 0px ${color}`, duration: seconds },
    0,
  );
}

const motions: Record<ActiveTextEffectPlan["kind"], Motion> = {
  reveal(timeline, overlay, parts, seconds, plan, replay) {
    addGlow(timeline, overlay, seconds);
    if (!replay)
      timeline.fromTo(
        overlay,
        { y: plan.translatePx },
        { y: 0, duration: Math.min(0.39, seconds), ease: "power2.out" },
        0,
      );
    const duration = Math.min(0.325, seconds);
    timeline.fromTo(
      parts,
      { opacity: 0 },
      {
        opacity: 1,
        duration,
        stagger: staggerWithin(parts.length, seconds, duration),
        ease: "power1.out",
      },
      0,
    );
  },
  typewriter(timeline, overlay, parts, seconds) {
    addGlow(timeline, overlay, seconds);
    const duration = 0.001;
    timeline.fromTo(
      parts,
      { opacity: 0 },
      {
        opacity: 1,
        duration,
        stagger: staggerWithin(parts.length, seconds, duration),
        ease: "steps(1)",
      },
      0,
    );
  },
  focus(timeline, overlay, _parts, seconds) {
    timeline.fromTo(
      overlay,
      { filter: "blur(5px)", opacity: 0.35 },
      {
        filter: "blur(0px)",
        opacity: 1,
        duration: seconds,
        ease: "power2.out",
      },
      0,
    );
  },
  emphasis(timeline, _overlay, parts, seconds, _plan, replay) {
    const color = getComputedStyle(parts[0]!)
      .getPropertyValue("--fs-action")
      .trim();
    timeline.fromTo(
      parts,
      { backgroundSize: "0% 2px", top: "0em" },
      {
        backgroundSize: "100% 2px",
        top: replay ? "0em" : "-0.09em",
        color,
        duration: seconds * 0.55,
        ease: "power2.out",
      },
      0,
    );
    timeline.to(parts, {
      top: "0em",
      duration: seconds * 0.45,
      ease: "power2.inOut",
    });
  },
  shake(timeline, overlay, _parts, seconds) {
    timeline.to(overlay, {
      keyframes: { x: [0, -5, 4, -3, 2, 0], easeEach: "sine.inOut" },
      duration: seconds,
    });
  },
  "word-wave"(timeline, _overlay, parts, seconds) {
    const duration = seconds * 0.57;
    timeline.to(parts, {
      keyframes: { top: ["0em", "-0.28em", "0em"], easeEach: "sine.inOut" },
      duration,
      stagger: staggerWithin(parts.length, seconds, duration),
    });
  },
  "sentence-reveal"(timeline, _overlay, parts, seconds, _plan, replay) {
    const duration = seconds * 0.4;
    timeline.fromTo(
      parts,
      { opacity: 0, top: replay ? "0em" : "0.22em" },
      {
        opacity: 1,
        top: "0em",
        duration,
        stagger: staggerWithin(parts.length, seconds, duration),
        ease: "power1.out",
      },
      0,
    );
  },
};

export function animateTextEffect(
  overlay: HTMLElement,
  parts: HTMLElement[],
  plan: ActiveTextEffectPlan,
  onFinish: () => void,
  replay = false,
) {
  const timeline = gsap.timeline({ paused: true, onComplete: onFinish });
  try {
    const seconds = plan.durationMs / 1000;
    motions[plan.kind](timeline, overlay, parts, seconds, plan, replay);
    if (replay) {
      const fade = Math.min(0.18, seconds * 0.35);
      timeline.to(
        overlay,
        { opacity: 0, duration: fade, ease: "power1.in" },
        seconds - fade,
      );
    }
    timeline.play();
  } catch (error) {
    timeline.kill();
    throw error;
  }
  return () => timeline.kill();
}
