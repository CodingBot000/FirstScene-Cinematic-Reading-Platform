import { gsap } from "gsap";

// Temporarily shortened so the pulse is easier to review on the landing page.
const pulseIntervalMs = 5_000;

function animateEntrance(letters: HTMLElement[], dot: HTMLElement) {
  const center = (letters.length - 1) / 2;
  return gsap
    .timeline()
    .from(letters, {
      x: (index) => (center - index) * 2,
      yPercent: (index) => (index % 2 ? 50 : 75),
      rotation: (index) => (index % 2 ? 26 : -26),
      scale: 0.65,
      opacity: 0.2,
      duration: 0.66,
      stagger: 0.036,
      ease: "back.out(1.9)",
    })
    .from(
      dot,
      {
        yPercent: -40,
        scale: 0.2,
        opacity: 0.2,
        duration: 0.46,
        ease: "elastic.out(1, 0.45)",
      },
      0.55,
    );
}

function animatePulse(letters: HTMLElement[], dot: HTMLElement) {
  const legDuration = 0.12;
  const returnDistanceAtNextStart = 0.8;
  // Invert sine.inOut to turn the return distance into a time offset.
  const returnTimeFraction =
    Math.acos(1 - 2 * returnDistanceAtNextStart) / Math.PI;
  const letterDelay = legDuration * (1 + returnTimeFraction);
  const pulse = gsap.timeline({
    defaults: {
      duration: legDuration,
      ease: "sine.inOut",
      repeat: 1,
      yoyo: true,
    },
  });

  letters.forEach((letter, index) => {
    pulse.to(letter, { yPercent: -8 }, index * letterDelay);
  });
  return pulse.to(
    dot,
    { yPercent: -15, scale: 1.12 },
    letters.length * letterDelay,
  );
}

export function mountLandingWordmarkMotion(
  wordmark: HTMLElement,
  playEntrance: boolean,
): () => void {
  const letters = [
    ...wordmark.querySelectorAll<HTMLElement>("[data-wordmark-letter]"),
  ];
  const dot = wordmark.querySelector<HTMLElement>(".wordmark-dot");
  if (!letters.length || !dot) return () => {};

  let active: gsap.core.Timeline | undefined;
  function stopActive() {
    active?.revert();
    active = undefined;
  }

  function play(timeline: gsap.core.Timeline) {
    active = timeline;
    timeline.eventCallback("onComplete", stopActive);
  }

  if (playEntrance && !document.hidden) play(animateEntrance(letters, dot));
  const interval = window.setInterval(() => {
    if (!document.hidden && !active) play(animatePulse(letters, dot));
  }, pulseIntervalMs);

  function handleVisibility() {
    if (document.hidden) stopActive();
  }

  document.addEventListener("visibilitychange", handleVisibility);
  return () => {
    window.clearInterval(interval);
    document.removeEventListener("visibilitychange", handleVisibility);
    stopActive();
  };
}
