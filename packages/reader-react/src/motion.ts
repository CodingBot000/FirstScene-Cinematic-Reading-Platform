import { gsap } from "gsap";
export function transitionScene(root: HTMLElement, reduced: boolean) {
  const current = root.querySelector<HTMLElement>(
      '[data-scene-layer="current"]',
    ),
    old = root.querySelector<HTMLElement>('[data-scene-layer="previous"]');
  const context = gsap.context(() => {
    if (!current) return;
    if (reduced) {
      gsap.set(current, { opacity: 1 });
      if (old) gsap.set(old, { opacity: 0 });
      return;
    }
    gsap.fromTo(
      current,
      { opacity: 0 },
      { opacity: 1, duration: 0.48, overwrite: true },
    );
    if (old)
      gsap.fromTo(
        old,
        { opacity: 1 },
        { opacity: 0, duration: 0.48, overwrite: true },
      );
  }, root);
  return () => context.revert();
}
