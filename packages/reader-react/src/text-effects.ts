import type { EffectPlan } from "@firstscene/reader-core";

/** Play a planned effect over a paragraph with plain text children. Returns an immediate stop function. */
export function playTextEffect(paragraph: HTMLElement, plan: EffectPlan) {
  if (plan.kind === "none") return () => {};

  let disposed = false;
  let stop: (() => void) | undefined;
  let restore: (() => void) | undefined;
  const finish = () => {
    if (disposed) return;
    disposed = true;
    try {
      stop?.();
    } finally {
      restore?.();
    }
  };

  void import("./text-effect-motion.js")
    .then(({ animateTextEffect }) => {
      if (disposed || !paragraph.isConnected || !paragraph.parentElement)
        return;
      const text = plan.graphemes.join("");
      if (paragraph.textContent !== text) return;

      const doc = paragraph.ownerDocument;
      const original = doc.createElement("span");
      const overlay = doc.createElement("span");
      overlay.className = "fs-effect-clone";
      overlay.dataset.textEffect = plan.kind;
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
      button.textContent = "즉시 표시";
      const onKey = (event: KeyboardEvent) => {
        if (event.key === "Escape") finish();
      };
      restore = () => {
        const returnFocus = doc.activeElement === button;
        original.replaceWith(...original.childNodes);
        overlay.remove();
        button.remove();
        paragraph.classList.remove("fs-text-effect-host");
        paragraph.removeEventListener("pointerdown", finish);
        doc.removeEventListener("keydown", onKey);
        if (returnFocus && paragraph.isConnected)
          paragraph.focus({ preventScroll: true });
      };

      original.style.opacity = "0";
      original.append(...paragraph.childNodes);
      paragraph.append(original, overlay);
      paragraph.classList.add("fs-text-effect-host");
      paragraph.after(button);
      paragraph.addEventListener("pointerdown", finish, { once: true });
      doc.addEventListener("keydown", onKey);
      button.addEventListener("click", finish, { once: true });
      stop = animateTextEffect(overlay, parts, plan, finish);
    })
    .catch(finish);

  return finish;
}
