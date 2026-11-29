# Reading sync state and verification

`createSyncStore` owns pending writes, response validation, rebase and the shared reset generation. The reader's local store holds browser preferences and the current anchor. The PostgreSQL repository owns confirmed rows and operation receipts. `readingView` derives user-visible state from these sources.

| Event | Store state or action | Invariant |
|---|---|---|
| Start or focus | `loading` while reading the session, then `local`, `saved` or a pending status | Keep the active browser epoch and restore a position only if the explicit location and trusted input allow it. |
| Change while disconnected | `offline` with a bounded, persisted latest intent per key | Preserve the user's latest intent and show its temporary status. |
| Send an intent | `saving` while the outcome is unknown | Keep the pending operation and its revision. |
| Receive a valid ACK | Settle the matching intent and show `saved` when the queue is clear | An older acknowledgement cannot erase a newer intent. A receipt and its mutation share one PostgreSQL transaction. |
| Lose a response | `error` or `saving` while retrying the same operation and body | A committed write can be confirmed through a retry without a second mutation. A definitive revision conflict may safely rebase a new attempt. |
| End session | `expired` for an expired epoch, or `deleting` while a delete is in flight | Fence earlier writes and use the same session and generation when reconciling. |
| Finish deletion | Publish `deleted` only after the server confirms, local cleanup succeeds, and the final reset marker is stored. Otherwise preserve `delete-error` and pause writes. | Pending state from the previous generation cannot become active again. |
| Change reading position | Anchor follows the latest valid reading action | The furthest ordinal is monotonic and completion requires the explicit action. |

| Cases | Evidence in the repository |
|---|---|
| SY-01 committed response lost | `tests/e2e/sync.spec.ts` commits through the real API, drops the downstream response and checks the replay body, UI state, revision and receipt count in the isolated database. |
| SY-02 old ACK, ambiguous response and latest intent | The same browser file exercises delayed ACK. `tests/unit/reading-sync.test.ts` covers 4 seeded sequences, response validation and conflict limits. |
| SY-03 same-epoch tabs | Browser tests disable BroadcastChannel and verify the existing storage-event fallback. The API exercises CAS and concurrent writes. |
| SY-04 partial outage | `tests/api/maintenance.spec.ts` fences an owned test database, observes readiness and delete 503 with a readable public route, and checks recovery. |
| SY-05 bounded retry | `tests/unit/reading-sync.test.ts` advances a fake clock through Retry-After. `tests/api/state.spec.ts` verifies the real write limit. |
| SY-06 reset and late cookie | The browser deletion tests cover responses received after deletion starts. Unit tests exercise operation, generation and epoch ordering. |
| SY-07 storage degradation | Browser tests force storage quota failure. Unit tests reject invalid durable state. |
| SY-08 page lifecycle | Browser coverage proves a real keepalive attempt on pagehide. A device crash or all bfcache conditions require separate evidence. |
| SY-09 location validation | Browser tests cover explicit hashes and trusted input. API and unit checks cover version and anchor validation. |
| SY-10 browser isolation | Session and database tests use separate isolated sessions. |

Reproduce with `pnpm test:unit` and `pnpm test:e2e -- tests/e2e/sync.spec.ts` using an owned disposable database. The SY-01 test queries the mutation receipt with the owner role only after the test database marker check. The application uses its restricted runtime role.

## Store-owned transitions

| Event or phase | Snapshot and mutable fields | Side effects in `createSyncStore` |
|---|---|---|
| Mount, focus, or external hint | `booting` gates one GET. `initialProgress` is set only from initial hydration. `data.epoch` is restored from the validated outbox/cache or accepted session. | Read the authenticated snapshot, persist shared state, then project safe preferences and anchors to cache. Channel events never establish a session. |
| Enqueue and flush | The store owns `flushing`, the durable queue, the latest anchors and the timer. Snapshot progresses through `local`/`offline`, `saving` and `saved`. | Persist, freeze operation ID and payload, send, validate ACK, merge with shared storage, then notify. A bookmark receipt is followed by GET because bookmarks have no revision. |
| Transient or permanent failure | `retryAt` is an absolute deadline. `blocked` pauses sends on expiry, conflicts or permanent contract errors. `stopped` blocks new local writes across a reset. | Schedule a retry on the current operation or publish an error. A definitive CAS conflict alone may create one new operation ID after GET. |
| Delete, reload, or resume | `erasing` and `resuming` hold distinct single flights. `generation` fences in-flight work. `resetPhase` mirrors the persisted marker. `deletionConfirmedFor` only remembers a received 204 in this document. | Persist the shared deleting marker, release the short storage lock, then acquire the network lock. Publish `deleted` after local cleanup and terminal marker. Resume verifies the exact retained epoch and records a fresh active marker. |
| Feedback | `feedbackFlight` and the per-story retry deadline are in memory. | Validate and transmit the explicitly submitted operation under the network lock. It is never added to the durable queue. |
| New recording or unmount | `beginNew` advances `generation` after an active marker is saved. Unmount clears `running` and the timer. | The browser hook owns subscriptions, visibility, online, pagehide and pageshow handling. It attaches one set of listeners for all mounted consumers. |

The durable snapshot is `{schemaVersion, reset, epoch, expiresAt, me, queue, settled}`. Pending items have key, method, path, body, changedAt, conflicts (0 or 1), and optional sent, ownerId and intentId. The reset marker contains schemaVersion, id and phase. The local cache owns the optimistic current anchor and preferences. PostgreSQL owns confirmed records and atomic operation receipts. Pure policy functions return values to the store without changing those owners or the network → storage lock order.
