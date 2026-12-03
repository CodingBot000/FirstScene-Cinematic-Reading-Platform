"use client";
import { PreferenceControls } from "../../../features/reader-preferences/PreferenceControls";
import { useRecordSettings } from "../../../features/reading-sync/use-reading-records";
import { saveStatus } from "../../../features/reading-sync/reading-view";
import { useState, useRef } from "react";
import { Button } from "@firstscene/ui/primitives";
import { Dialog } from "@firstscene/ui/overlays";
export function SettingsPanel() {
  const records = useRecordSettings();
  const [deleting, setDeleting] = useState(false);
  const status = useRef<HTMLParagraphElement>(null);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const showStatus =
    (records.status === "error" && !records.autoRetryPending) ||
    records.status === "expired" ||
    records.status === "deleting" ||
    records.status === "delete-error" ||
    records.status === "deleted";
  const statusMessage =
    records.localNotice ??
    (showStatus ? (records.notice ?? saveStatus(records.status)) : null);
  return (
    <>
      <fieldset
        className="settings-fieldset"
        disabled={!records.ready || records.paused}
      >
        <legend className="fs-sr-only">읽기 환경</legend>
        <PreferenceControls
          preferences={records.preferences}
          usesDefaultFontSize={records.usesDefaultFontSize}
          onChange={records.savePreferences}
        />
      </fieldset>
      {statusMessage ? (
        <p className="reading-note" role="status" ref={status} tabIndex={-1}>
          {statusMessage}
        </p>
      ) : null}
      {records.canRetry && !records.autoRetryPending ? (
        <Button variant="secondary" onClick={records.retry}>
          저장 상태 다시 확인
        </Button>
      ) : null}
      {records.canResumeDeletion && !deleting ? (
        <Button
          variant="secondary"
          onClick={() => void records.resumeAfterFailedDeletion()}
        >
          기존 기록 계속 사용
        </Button>
      ) : null}
      {records.status === "deleted" ? (
        <a href="/discover" className="fs-text-link">
          새 이야기 만나기
        </a>
      ) : null}
      <h2>기록의 범위</h2>
      <p>
        회원 계정 없이 이 브라우저에서 기록을 보관하며 다른 기기에 동기화하지
        않습니다. 세션은 발급 후 30일 동안 사용할 수 있어요. 만료 기록은 정리
        작업에서 삭제합니다.
      </p>
      <h2>독서 기록 삭제</h2>
      <p>
        이 브라우저의 설정, 읽기 위치, 저장 문장과 피드백을 모두 지웁니다.
        삭제한 기록은 복구할 수 없습니다.
      </p>
      <Button
        ref={deleteButton}
        onClick={() => setDeleting(true)}
        disabled={records.status === "deleting" || records.status === "deleted"}
      >
        독서 기록 모두 삭제
      </Button>
      <Dialog
        returnFocusTo={deleteButton}
        open={deleting}
        onOpenChange={setDeleting}
        title="독서 기록을 모두 삭제할까요?"
        description="서버 기록과 이 기기의 임시 기록을 함께 지워요. 진행 중인 저장도 멈춰요."
        onCloseAutoFocus={(event) => {
          if (records.status === "deleted") {
            event.preventDefault();
            status.current?.focus({ preventScroll: true });
          }
        }}
        actions={
          <>
            <Button
              disabled={records.status === "deleting"}
              onClick={async () => {
                if (
                  !records.canResumeDeletion ||
                  (await records.resumeAfterFailedDeletion())
                )
                  setDeleting(false);
              }}
            >
              {records.canResumeDeletion ? "기존 기록 계속 사용" : "취소"}
            </Button>
            <Button
              disabled={records.status === "deleting"}
              onClick={async () => {
                if (await records.erase()) {
                  setDeleting(false);
                }
              }}
            >
              모든 기록 삭제
            </Button>
          </>
        }
      >
        {records.deletionNotice && records.status !== "deleted" ? (
          <p role="status">{records.deletionNotice}</p>
        ) : null}
      </Dialog>
    </>
  );
}
