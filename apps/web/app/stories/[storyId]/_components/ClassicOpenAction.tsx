"use client";

import { StoryOpenLink } from "../../../../components/StoryCoverTransition";
import { useReadingMotionPreference } from "../../../../features/reading-sync/use-reading-records";

export function ClassicOpenAction({ storyId }: { storyId: string }) {
  const animate = useReadingMotionPreference();
  return (
    <>
      <div className="story-actions">
        <StoryOpenLink
          className="fs-button fs-primary fs-lg"
          href={"/read/" + storyId}
          animate={animate}
        >
          처음부터 읽기
        </StoryOpenLink>
      </div>
      <p className="reading-note">고전은 다시 열면 첫 문단부터 시작해요.</p>
    </>
  );
}
