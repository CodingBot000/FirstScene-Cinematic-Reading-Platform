import { useEffect, useRef, useState } from "react";
import { planTextEffect } from "@firstscene/reader-core";
import { playTextEffect } from "@firstscene/reader-react/text-effects";
import type { Effect } from "@firstscene/story-schema";
import { Button } from "@firstscene/ui/primitives";

const samples = [
  { effect: "reveal", label: "서서히 나타나기" },
  { effect: "typewriter", label: "타이핑" },
  { effect: "focus", label: "흐림에서 선명하게" },
  { effect: "emphasis", label: "핵심 단어 강조" },
  { effect: "shake", label: "가벼운 흔들림" },
  { effect: "word-wave", label: "단어 파문" },
  { effect: "sentence-reveal", label: "문장별 등장" },
] satisfies { effect: Effect; label: string }[];
const sample = "문틈에서 작은 빛이 번졌다. 늦은 발소리가 복도를 건넜다.";

function TextEffectsPreview() {
  const paragraph = useRef<HTMLParagraphElement>(null);
  const stop = useRef<() => void>(undefined);
  const [active, setActive] = useState<Effect>("reveal");
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const cancel = () => stop.current?.();
    media.addEventListener("change", cancel);
    return () => {
      media.removeEventListener("change", cancel);
      cancel();
    };
  }, []);

  function preview(effect: Effect) {
    stop.current?.();
    setActive(effect);
    if (paragraph.current)
      stop.current = playTextEffect(
        paragraph.current,
        planTextEffect(
          sample,
          effect,
          {
            mode: "cinematic",
            reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
          },
          "작은 빛",
        ),
      );
  }

  return (
    <main className="lab-text-effects" data-theme="dark">
      <div className="lab">
        <h1>텍스트 효과</h1>
        <p className="fs-type-reading" ref={paragraph} tabIndex={-1}>
          {sample}
        </p>
        <div className="lab-row" role="group" aria-label="효과 재생">
          {samples.map(({ effect, label }) => (
            <Button
              key={effect}
              variant={active === effect ? "primary" : "secondary"}
              aria-pressed={active === effect}
              onClick={() => preview(effect)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
    </main>
  );
}

export default {
  title: "FirstScene/Text Effects",
  parameters: { layout: "fullscreen" },
};
export const Preview = { render: () => <TextEffectsPreview /> };
