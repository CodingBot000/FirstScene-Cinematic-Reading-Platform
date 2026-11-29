import type { ReadingAnchor } from "@firstscene/story-schema";
import type { Durable, Pending, ResetPhase } from "./outbox";
import { prefsFromDto } from "./selectors";
import type { Me, ProgressWrite } from "./transport.generated";
import { isTransport } from "./validate";

export function assessSnapshot(
  epoch: Durable["epoch"],
  previous: Me | null,
  incoming: Me,
) {
  if (epoch && epoch !== incoming.session.epoch) return null;
  return { changed: JSON.stringify(previous) !== JSON.stringify(incoming) };
}

export function receivedPreferences(me: Me, queue: readonly Pending[]) {
  const pending = queue.find((item) => item.key === "preferences");
  if (!pending) return prefsFromDto(me.preferences);
  if (isTransport("PreferencesWrite", pending.body))
    return prefsFromDto(pending.body);
}

function confirmResponse(me: Me, item: Pending, response: unknown): Me {
  if (item.key === "preferences") {
    if (!isTransport("Preferences", response))
      throw new Error("INVALID_PREFERENCES_RESPONSE");
    return {
      ...me,
      preferences:
        response.revision >= me.preferences.revision
          ? response
          : me.preferences,
    };
  }
  if (item.key.startsWith("progress:")) {
    if (
      !isTransport("Progress", response) ||
      response.storyId !== item.key.slice("progress:".length)
    )
      throw new Error("INVALID_PROGRESS_RESPONSE");
    const newer = me.progress.find(
      (p) => p.storyId === response.storyId && p.revision > response.revision,
    );
    return {
      ...me,
      progress: [
        ...me.progress.filter((p) => p.storyId !== response.storyId),
        newer ?? response,
      ],
    };
  }
  const [, storyId, targetId] = item.key.split(":");
  const remaining = me.bookmarks.filter(
    (b) => b.storyId !== storyId || b.targetId !== targetId,
  );
  if (item.method === "DELETE") return { ...me, bookmarks: remaining };
  if (
    !isTransport("Bookmark", response) ||
    response.storyId !== storyId ||
    response.targetId !== targetId
  )
    throw new Error("INVALID_BOOKMARK_RESPONSE");
  return { ...me, bookmarks: [...remaining, response] };
}

export function reconcileAcknowledgement(
  me: Me,
  queue: readonly Pending[],
  item: Pending,
  response: unknown,
) {
  return {
    me: confirmResponse(me, item, response),
    // An older acknowledgement settles only its own operation.
    queue: queue.filter(
      (pending) =>
        pending.key !== item.key ||
        pending.body.operationId !== item.body.operationId,
    ),
  };
}

export function revisionForWrite(me: Me, key: string) {
  return key === "preferences"
    ? me.preferences.revision
    : (me.progress.find((p) => p.storyId === key.slice("progress:".length))
        ?.revision ?? 0);
}

export function movedAfterCompletion(
  latest: ReadingAnchor | undefined,
  sent: ProgressWrite,
): latest is ReadingAnchor {
  return (
    latest?.contentHash === sent.contentHash &&
    (latest.beatId !== sent.beatId ||
      Math.abs(latest.fraction - sent.fraction) >= 0.005)
  );
}

export function pendingReset(phase: ResetPhase) {
  return phase === "deleting" || phase === "failed";
}
