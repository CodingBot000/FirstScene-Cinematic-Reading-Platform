import { TransportFailure } from "./transport";

export type FeedbackSendResult =
  | { status: "accepted" }
  | { status: "retryable" | "rejected"; message: string; retryAt?: number };

export function writeDisposition(
  error: unknown,
  operationIsCurrent: boolean,
  conflicts: number,
) {
  if (!(error instanceof TransportFailure)) return "propagate";
  if (error.status === 429 && error.code === "BOOKMARK_LIMIT")
    return "bookmark-limit";
  if (error.status !== 409 || error.code !== "REVISION_CONFLICT")
    return "propagate";
  if (!operationIsCurrent) return "refresh";
  return conflicts === 0 ? "rebase" : "propagate";
}

export function syncFailure(error: unknown) {
  if (error instanceof TransportFailure && error.status === 401)
    return {
      status: "expired" as const,
      notice:
        "세션이 만료되어 동기화를 멈췄어요. 임시 요청은 새 세션에 자동 적용하지 않아요.",
    };
  if (
    error instanceof TransportFailure &&
    error.status < 500 &&
    error.status !== 429
  ) {
    let notice = "기록을 서버에 저장하지 못했어요. 임시 기록은 유지돼요.";
    if (error.code === "REVISION_CONFLICT")
      notice =
        "다른 탭과 저장이 겹쳤어요. 임시 기록을 유지하고 자동 재시도를 멈췄어요.";
    else if (error.code === "CONTENT_CHANGED")
      notice = "이야기가 갱신됐어요. 임시 기록을 유지하고 동기화를 멈췄어요.";
    return { status: "error" as const, notice };
  }
  return null;
}

const retrySeconds = [1, 2, 4, 8, 16, 30] as const;

export function retryDelay(error: unknown, attempt: number, random: number) {
  const backoff =
    retrySeconds[Math.min(attempt, retrySeconds.length - 1)]! * 1000 +
    random * 250;
  const retryAfter =
    error instanceof TransportFailure ? error.retryAfter * 1000 : 0;
  return Math.max(backoff, retryAfter);
}

export function progressDelay(firstQueuedAt: number, now: number) {
  return Math.min(750, Math.max(0, 5000 - (now - firstQueuedAt)));
}

export function feedbackFailure(
  error: unknown,
  now: number,
): FeedbackSendResult {
  if (error instanceof TransportFailure) {
    if (error.status === 429)
      return {
        status: "retryable",
        message:
          error.code === "FEEDBACK_LIMIT"
            ? "이 작품의 오늘 평가는 5회까지예요. 한국 시간 자정 이후 다시 보내 주세요."
            : "요청이 많아요. 잠시 기다린 뒤 다시 보내 주세요.",
        retryAt: now + Math.max(1, error.retryAfter) * 1000,
      };
    if (error.status < 500)
      return {
        status: "rejected",
        message:
          error.status === 401
            ? "세션이 만료됐어요. 이전 평가를 새 세션으로 보내지 않았어요."
            : "평가를 수락하지 못했어요. 현재 기록을 확인해 주세요.",
      };
  }
  return {
    status: "retryable",
    message:
      "전송 결과를 확인하지 못했어요. 같은 평가를 다시 보내면 중복 저장하지 않아요.",
  };
}
