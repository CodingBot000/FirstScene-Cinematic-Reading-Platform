"use client";

import { useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ReadingToolbar } from "@firstscene/ui/reader-controls";
import { useReaderPreferences } from "../../../../features/reading-sync/use-reading-records";
import { ReaderFrame } from "./ReaderFrame";
import { ReaderSettingsDialog } from "./ReaderSettingsDialog";

export function ClassicReader({
  storyId,
  title,
  children,
}: {
  storyId: string;
  title: string;
  children: ReactNode;
}) {
  const {
    preferences,
    usesDefaultFontSize,
    ready,
    paused,
    notice,
    savePreferences,
  } = useReaderPreferences();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);

  return (
    <ReaderFrame
      theme={preferences.theme}
      ready={ready}
      usesDefaultFontSize={usesDefaultFontSize}
    >
      <ReadingToolbar
        title={title}
        backHref={"/stories/" + storyId}
        settingsButtonRef={settingsButton}
        onSettings={() => setSettingsOpen(true)}
      />
      <main id="main">
        <div
          className="fs-reader fs-reader-plain"
          style={
            {
              "--fs-reading-size": preferences.fontSize + "px",
            } as CSSProperties
          }
        >
          {children}
        </div>
      </main>
      <ReaderSettingsDialog
        returnFocusTo={settingsButton}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        writesPaused={paused}
        preferences={preferences}
        usesDefaultFontSize={usesDefaultFontSize}
        onChange={savePreferences}
        showPresentation={false}
      >
        {notice ? (
          <p className="reading-note" role="status">
            {notice}
          </p>
        ) : null}
      </ReaderSettingsDialog>
    </ReaderFrame>
  );
}
