import type { ReactNode, Ref } from "react";
import { Button } from "./controls.js";
import { NavigationIcon } from "./navigation-icon.js";

export function Toast({
  message,
  tone = "info",
  onDismiss,
}: {
  message: string;
  tone?: "info" | "error" | "success";
  onDismiss?: () => void;
}) {
  return (
    <div className={`fs-toast fs-toast-${tone}`} role="status">
      <p>{message}</p>
      {onDismiss ? (
        <Button variant="ghost" onClick={onDismiss}>
          알림 닫기
        </Button>
      ) : null}
    </div>
  );
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <section className="fs-empty">
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </section>
  );
}
export function ErrorState({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <section className="fs-error">
      <h2>{title}</h2>
      <p>{message}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          다시 시도
        </Button>
      ) : null}
    </section>
  );
}
export function ReadingToolbar({
  title,
  sceneIndex,
  sceneCount,
  saveStatus,
  onBack,
  backHref,
  homeLink,
  destinationLinks,
  onSettings,
  onToc,
  settingsButtonRef,
  tocButtonRef,
}: {
  title: string;
  sceneIndex?: number;
  sceneCount?: number;
  saveStatus?: string | undefined;
  onBack?: () => void;
  backHref?: string;
  homeLink?: ReactNode;
  destinationLinks?: ReactNode;
  onSettings: () => void;
  onToc?: () => void;
  settingsButtonRef?: Ref<HTMLButtonElement>;
  tocButtonRef?: Ref<HTMLButtonElement>;
}) {
  const backLabel = "작품 소개";
  return (
    <header className="fs-reading-toolbar">
      {homeLink ??
        (backHref ? (
          <a className="fs-button fs-ghost" href={backHref}>
            {backLabel}
          </a>
        ) : (
          <Button variant="ghost" onClick={onBack}>
            {backLabel}
          </Button>
        ))}
      <span className="fs-toolbar-reading">
        <span className="fs-toolbar-title" title={title}>
          {title}
        </span>
        {saveStatus ? (
          <small className="fs-save-status" title={saveStatus}>
            {saveStatus}
          </small>
        ) : null}
      </span>
      {sceneIndex !== undefined && sceneCount !== undefined ? (
        <span className="fs-scene-count">
          {sceneIndex}/{sceneCount}
        </span>
      ) : null}
      {onToc ? (
        <Button variant="ghost" ref={tocButtonRef} onClick={onToc}>
          목차
        </Button>
      ) : null}
      <div className="fs-reader-actions">
        {destinationLinks}
        <Button
          variant="ghost"
          className="fs-navigation-icon"
          aria-label="설정"
          title="설정"
          ref={settingsButtonRef}
          onClick={onSettings}
        >
          <NavigationIcon name="settings" />
        </Button>
      </div>
    </header>
  );
}
