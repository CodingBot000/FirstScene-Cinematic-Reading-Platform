import type { EffectPlan } from "@firstscene/reader-core";
import type { animateTextEffect } from "./text-effect-motion.js";

type AnimateTextEffect = typeof animateTextEffect;

function mountTextEffect(
  paragraph: HTMLElement,
  plan: EffectPlan,
  animate: AnimateTextEffect,
  onFinish?: () => void,
  replay = false,
) {
  if (
    plan.kind === "none" ||
    !paragraph.isConnected ||
    !paragraph.parentElement ||
    paragraph.textContent !== plan.graphemes.join("")
  )
    return;

  const doc = paragraph.ownerDocument;
  const original = doc.createElement("span");
  original.className = "fs-effect-original";
  const overlay = doc.createElement("span");
  overlay.className = "fs-effect-clone";
  overlay.dataset.textEffect = plan.kind;
  if (replay) overlay.dataset.textEffectReplay = "";
  overlay.setAttribute("aria-hidden", "true");
  const parts: HTMLElement[] = [];
  for (const segment of plan.segments) {
    if (!segment.animated) {
      overlay.append(segment.text);
      continue;
    }
    const part = doc.createElement("span");
    part.className = "fs-effect-part";
    part.textContent = segment.text;
    overlay.append(part);
    parts.push(part);
  }

  const button = doc.createElement("button");
  button.type = "button";
  button.className = "fs-show-immediately";
  button.textContent = replay ? "효과 건너뛰기" : "즉시 표시";
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") finish();
  };
  let stop: (() => void) | undefined;
  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    try {
      stop?.();
    } finally {
      const returnFocus = doc.activeElement === button;
      original.replaceWith(...original.childNodes);
      overlay.remove();
      button.remove();
      paragraph.classList.remove("fs-text-effect-host");
      paragraph.removeEventListener("pointerdown", finish);
      doc.removeEventListener("keydown", onKey);
      if (returnFocus && paragraph.isConnected)
        paragraph.focus({ preventScroll: true });
      onFinish?.();
    }
  }

  if (!replay) original.style.opacity = "0";
  original.append(...paragraph.childNodes);
  paragraph.append(original, overlay);
  paragraph.classList.add("fs-text-effect-host");
  paragraph.after(button);
  paragraph.addEventListener("pointerdown", finish, { once: true });
  doc.addEventListener("keydown", onKey);
  button.addEventListener("click", finish, { once: true });

  try {
    stop = animate(overlay, parts, plan, finish, replay);
    return finished ? undefined : finish;
  } catch {
    finish();
  }
}

export async function loadTextEffectPlayer() {
  const { animateTextEffect } = await import("./text-effect-motion.js");
  return (
    paragraph: HTMLElement,
    plan: EffectPlan,
    onFinish?: () => void,
    options?: { replay: boolean },
  ) =>
    mountTextEffect(
      paragraph,
      plan,
      animateTextEffect,
      onFinish,
      options?.replay,
    );
}

/** Play a planned effect over a paragraph with plain text children. Returns an immediate stop function. */
export function playTextEffect(paragraph: HTMLElement, plan: EffectPlan) {
  if (plan.kind === "none") return () => {};

  let disposed = false;
  let stop: (() => void) | undefined;
  void loadTextEffectPlayer()
    .then((play) => {
      if (!disposed) stop = play(paragraph, plan);
    })
    .catch(() => {});

  return () => {
    disposed = true;
    stop?.();
  };
}
