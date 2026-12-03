"use client";

import type { PreviewStory } from "../../lib/preview-catalog";
import { Button, Dialog } from "@firstscene/ui";

type PreviewNoticeProps = {
  story: PreviewStory | null;
  onDismiss: () => void;
  href: string;
  linkLabel: string;
};

/** Shared publication boundary: concepts may be inspected, never read. */
export function PreviewNotice({
  story,
  onDismiss,
  href,
  linkLabel,
}: PreviewNoticeProps) {
  return story ? (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onDismiss();
      }}
      title={story.title}
      description="이 작품은 현재 공개 준비 중입니다."
      contentClassName="preview-dialog"
      actions={
        <>
          <a className="fs-button fs-ghost" href={href} onClick={onDismiss}>
            {linkLabel}
          </a>
          <Button variant="secondary" onClick={onDismiss}>
            닫기
          </Button>
        </>
      }
    >
      <p className="preview-dialog-summary">{story.summary}</p>
      <p>본문과 읽기 기능은 아직 공개되지 않았습니다.</p>
    </Dialog>
  ) : null;
}
