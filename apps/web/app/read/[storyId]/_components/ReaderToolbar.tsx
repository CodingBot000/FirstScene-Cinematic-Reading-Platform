"use client";

import type { ComponentProps } from "react";
import { ReadingToolbar } from "@firstscene/ui/reader-controls";
import { NavigationLink } from "../../../../components/NavigationLink";

export function ReaderToolbar({
  onLeave,
  ...controls
}: Omit<
  ComponentProps<typeof ReadingToolbar>,
  "onBack" | "backHref" | "homeLink" | "destinationLinks"
> & { onLeave?: () => void }) {
  return (
    <ReadingToolbar
      {...controls}
      homeLink={<NavigationLink to="home" onNavigate={onLeave} />}
      destinationLinks={
        <nav className="fs-reader-destinations" aria-label="읽기 화면 이동">
          <NavigationLink to="discover" onNavigate={onLeave} />
          <NavigationLink to="library" onNavigate={onLeave} />
        </nav>
      }
    />
  );
}
