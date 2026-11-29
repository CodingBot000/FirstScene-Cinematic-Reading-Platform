import { expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import {
  assessSnapshot,
  reconcileAcknowledgement,
} from "../../apps/web/features/reading-sync/reconciliation";
import type { Pending } from "../../apps/web/features/reading-sync/outbox";
import type { Me } from "../../apps/web/features/reading-sync/transport.generated";

const me: Me = {
  session: { epoch: randomUUID(), expiresAt: "2026-12-01T00:00:00.000Z" },
  preferences: {
    mode: "plain",
    effects: "reduced",
    fontSize: 22,
    theme: "light",
    revision: 3,
  },
  progress: [],
  bookmarks: [],
  serverPersistence: true,
};

it("settles only the acknowledged operation and keeps the more recent server revision", () => {
  const pending: Pending = {
    key: "preferences",
    method: "PUT",
    path: "/api/v1/preferences",
    body: {
      operationId: randomUUID(),
      expectedRevision: 0,
      mode: "plain",
      effects: "reduced",
      fontSize: 18,
      theme: "light",
    },
    conflicts: 0,
    changedAt: 1,
  };
  const newer: Pending = {
    ...pending,
    changedAt: 2,
    body: { ...pending.body, operationId: randomUUID() },
  };
  const queue = [newer];
  const confirmed = reconcileAcknowledgement(me, queue, pending, {
    ...me.preferences,
    fontSize: 18,
    revision: 1,
  });
  expect(confirmed.me.preferences).toBe(me.preferences);
  expect(confirmed.queue).toEqual(queue);
  expect(
    reconcileAcknowledgement(me, queue, newer, me.preferences).queue,
  ).toEqual([]);
});

it("rejects an ACK with another bookmark scope without changing the incoming snapshot or queue", () => {
  const item: Pending = {
    key: "bookmark:post-office:mail-s01-b01",
    method: "PUT",
    path: "/api/v1/bookmarks/post-office/mail-s01-b01",
    body: { operationId: randomUUID(), contentVersion: 1 },
    conflicts: 0,
    changedAt: 1,
  };
  const queue = Object.freeze([item]);
  expect(() =>
    reconcileAcknowledgement(me, queue, item, {
      storyId: "post-office",
      targetId: "mail-s01-b02",
      contentVersion: 1,
      createdAt: "2026-11-29T00:00:00.000Z",
    }),
  ).toThrow("INVALID_BOOKMARK_RESPONSE");
  expect(me.bookmarks).toEqual([]);
  expect(queue).toEqual([item]);
  expect(assessSnapshot(randomUUID(), null, me)).toBeNull();
  expect(assessSnapshot(me.session.epoch, me, me)).toEqual({ changed: false });
});
