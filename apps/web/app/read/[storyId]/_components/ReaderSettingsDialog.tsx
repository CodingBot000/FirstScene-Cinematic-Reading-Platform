import type { ComponentProps, ReactNode } from "react";
import { Dialog } from "@firstscene/ui/overlays";
import { PreferenceControls } from "../../../../features/reader-preferences/PreferenceControls";

type ReaderSettingsDialogProps = Pick<
  ComponentProps<typeof Dialog>,
  "open" | "onOpenChange" | "returnFocusTo" | "onCloseAutoFocus"
> &
  Pick<
    ComponentProps<typeof PreferenceControls>,
    "preferences" | "usesDefaultFontSize" | "onChange" | "showPresentation"
  > & { writesPaused: boolean; children?: ReactNode };

export function ReaderSettingsDialog({
  preferences,
  usesDefaultFontSize,
  onChange,
  showPresentation = true,
  writesPaused,
  children,
  ...dialog
}: ReaderSettingsDialogProps) {
  return (
    <Dialog
      {...dialog}
      theme={preferences.theme}
      title="읽기 설정"
      description="설정은 바로 반영되고 이 기기에 임시 저장돼요."
    >
      <fieldset className="fs-fieldset" disabled={writesPaused}>
        <legend className="fs-sr-only">읽기 환경</legend>
        <PreferenceControls
          preferences={preferences}
          usesDefaultFontSize={usesDefaultFontSize}
          onChange={onChange}
          showPresentation={showPresentation}
        />
      </fieldset>
      {children}
    </Dialog>
  );
}
