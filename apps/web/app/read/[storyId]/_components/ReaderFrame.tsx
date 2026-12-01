import type { MouseEventHandler, ReactNode } from "react";
import type { ReaderPrefs } from "@firstscene/story-schema";

export function ReaderFrame({
  theme,
  ready,
  usesDefaultFontSize,
  onSkipToContent,
  children,
}: {
  theme: ReaderPrefs["theme"];
  ready: boolean;
  usesDefaultFontSize: boolean;
  onSkipToContent?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
}) {
  return (
    <div
      data-theme={theme}
      className="reader-page"
      data-reader-ready={ready ? "true" : "false"}
      data-reading-size={usesDefaultFontSize ? "default" : undefined}
    >
      <a href="#main" className="skip-link" onClick={onSkipToContent}>
        본문 바로가기
      </a>
      {children}
    </div>
  );
}
