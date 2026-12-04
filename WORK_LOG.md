# WORK_LOG — append-only

## 2026-11-18 · 문서 패키지 전달 기준선
- 구분: specification delivery, 제품 개발 아님
- 작성 범위: 명세, 계약, 완결원고, 이미지프롬프트, 자율개발 원장/검증 도구
- 제품 코드/생성 이미지/실행 DB/공개 URL: 아직 없음
- 제품 테스트 결과: 아직 없음
- 다음: P00-T01 실제 환경 검사

## 이후 항목 형식
```text
시각(ISO8601 + timezone):
Task/Defect ID:
상태 전이:
실제 변경 파일:
결정 및 trade-off:
실행 명령 + exit code:
실제 검수 유형(agent_visual / human / automated):
증거 파일 + hash:
결과 코드 commit SHA:
실패 원인 / 복구 시도 / 재검증:
외부 blocker와 필요한 조건(비밀값 금지):
다음 ready task:
```
빈 항목을 PASS로 해석하지 않는다. 재시도 실패/이전 gate 실패도 지우지 않는다. 결과코드 commit과 상태기록 checkpoint commit을 구분한다.


## 2026-11-18 — 문서 패키지 검수
- 범위: 문서·계약·예시·계획만. 앱 구현, 이미지 생성, DB 실행, 배포는 수행하지 않았다.
- 결과: 정적 검사 17개 그룹 통과, 검사기 자체 테스트 16개 통과.
- 보완: 이미지 접근성·필드 계약, QA 추적, 상태 메타데이터, 전달용 검사 모드, 검수/수정 작업의 진입 조건.
- 증거: `evidence/package-validation.json`, `evidence/package-checker-tests.txt`, `docs/13_VERIFICATION_REPORT.md`.
- 제품 작업: 모든 task PENDING 유지. 다음 실제 개발 작업은 P00-T01.

## 2026-11-17T16:40:38.339133+00:00 — P00-T01
- IN_PROGRESS → VERIFYING → DONE; 환경 탐침 결과 evidence/preflight.md 및 execution/capabilities.json에 기록.
- 로컬 초기화; 기존 문서 보존, 원격·유료 API·다른 프로젝트 변경 없음.
- native 도구 노출과 browser inventory 확인, 실제 model unknown. 제품 렌더/이미지 생성은 미수행.
- 결과 코드 commit: 1822e7aaa4916552821bfc66e70b06e4a92b6086. 다음 P00-T02.

## 2026-11-17T16:43:42.780224+00:00 — P00-T02
- workspace7 packages/apps2, exact pins/lockfile, strict TypeScript/lint, explicit failing unimplemented commands.
- install --frozen-lockfile/lint/typecheck/boundaries exit0; regex checker first failure fixed and reverified.
- code commit 68135c9f9e61ec6a823aba564bdbcec268312510; evidence/toolchain.md. 다음 P01-T01.

## 2026-11-17T16:47:43.578Z — P01-T01
- VERIFYING → DONE. Code commit: 92e0747aca51a1e46cf2db27c9bd5b1214534003. Evidence: evidence/design/initial-decisions.md, evidence/design/package-validation.json.

## 2026-11-17T16:47:43.625Z — P01-T02
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T16:49:02.317Z — P01-T02
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T16:49:02.396Z — P01-T02
- VERIFYING → DONE. Code commit: 882a09dd45d537415fe85e48000d826c9e9c522d. Evidence: evidence/design/contrast.json, evidence/design/fonts.md, tests/unit/tokens.test.ts.

## 2026-11-17T16:49:02.437Z — P01-T03
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T16:54:45.108Z — P01-T03
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T16:54:45.202Z — P01-T03
- VERIFYING → DONE. Code commit: d38d94a91b6ad7f8b2b53b9bf0d37265e9d3295e. Evidence: evidence/design/components.md, tests/unit/ui.test.ts.

## 2026-11-17T16:54:45.241Z — P02-T01
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T16:58:19.445Z — P02-T01
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T16:58:19.550Z — P02-T01
- VERIFYING → DONE. Code commit: c0bd24049f48f2efea98121e37f7a6d4f3f99c36. Evidence: evidence/content/compiler.json, evidence/content/compiler-notes.md, tests/unit/compiler.test.ts.

## 2026-11-17T16:58:19.591Z — P02-T02
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T16:58:49.017Z — P02-T02
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T16:58:49.083Z — P02-T02
- VERIFYING → DONE. Code commit: 9cd192361a25540d6f9e2b310906bc23720e92b0. Evidence: evidence/content/editorial-review.md, evidence/content/compiler.json, content/generated/stories/post-office.json, content/generated/stories/tide-station.json.

## 2026-11-17T16:58:49.123Z — P02-T03
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T17:03:03.194Z — P02-T03
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T17:03:03.285Z — P02-T03
- VERIFYING → DONE. Code commit: 3e7383be3bb0eb6f72299a9c1057e7d15ea55a00. Evidence: evidence/content/image-pipeline.md, evidence/content/asset-queue.txt, tests/unit/assets.test.ts.

## 2026-11-17T17:03:03.325Z — P02-T04
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T17:04:47.602Z — P03-T01
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T17:12:13.264Z — P03-T02
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T17:17:23.302Z — P03-T01
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T17:17:23.416Z — P03-T01
- VERIFYING → DONE. Code commit: 86f9a578a3153eb374c4a5934d1f153aa350d7e4. Evidence: evidence/ui/ssr.md, evidence/ui/p03-public-results.json, evidence/ui/p03-hashes.json.

## 2026-11-17T17:17:23.463Z — P03-T02
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T17:17:23.530Z — P03-T02
- VERIFYING → DONE. Code commit: 2ee70a079eb3378da7d2450247a188d7adbb64fb. Evidence: evidence/ui/reader-core.md, tests/unit/reader-core.test.ts.

## 2026-11-17T17:17:23.571Z — P03-T03
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T17:41:07.907Z — P03-T01
- DONE → VERIFYING. Code commit: 86f9a578a3153eb374c4a5934d1f153aa350d7e4. Evidence: in progress.

## 2026-11-17T17:41:08.013Z — P03-T01
- VERIFYING → DONE. Code commit: 89a46710cbc3b0bd002167ac9e5a19fd32910728. Evidence: evidence/ui/ssr.md, evidence/ui/p03-renderer-results.json.

## 2026-11-17T17:41:08.054Z — P03-T03
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T17:41:08.084Z — P03-T03
- VERIFYING → DONE. Code commit: 89a46710cbc3b0bd002167ac9e5a19fd32910728. Evidence: evidence/ui/renderer.md, evidence/ui/p03-renderer-results.json, evidence/ui/reader-p03-1440.png, evidence/ui/reader-p03-390.png.

## 2026-11-17T17:41:08.125Z — P03-T04
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T17:57:13.254Z — P03-T04
- IN_PROGRESS → FAILED_REPAIR. Evidence: in progress.

## 2026-11-17T18:16:53.086Z — P01-T03
- DONE → VERIFYING. Code commit: d38d94a91b6ad7f8b2b53b9bf0d37265e9d3295e. Evidence: in progress.

## 2026-11-17T18:16:53.200Z — P01-T03
- VERIFYING → DONE. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: evidence/design/components.md, tests/unit/ui.test.ts, evidence/ui/p03-preferences-full-results.json.

## 2026-11-17T18:16:53.248Z — P03-T01
- DONE → VERIFYING. Code commit: 89a46710cbc3b0bd002167ac9e5a19fd32910728. Evidence: in progress.

## 2026-11-17T18:16:53.278Z — P03-T01
- VERIFYING → DONE. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: evidence/ui/ssr.md, evidence/ui/p03-preferences-full-results.json.

## 2026-11-17T18:16:53.317Z — P03-T03
- DONE → VERIFYING. Code commit: 89a46710cbc3b0bd002167ac9e5a19fd32910728. Evidence: in progress.

## 2026-11-17T18:16:53.346Z — P03-T03
- VERIFYING → DONE. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: evidence/ui/renderer.md, evidence/ui/p03-preferences-full-results.json.

## 2026-11-17T18:16:53.387Z — P03-T04
- FAILED_REPAIR → VERIFYING. Evidence: in progress.

## 2026-11-17T18:16:53.417Z — P03-T04
- VERIFYING → DONE. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: evidence/ui/preferences.md, evidence/ui/p03-preferences-full-results.json, evidence/ui/reader-settings-p03.png.

## 2026-11-17T18:16:53.457Z — P04-T01
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T18:39:25.379Z — P04-T01
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T18:39:25.497Z — P04-T01
- VERIFYING → DONE. Code commit: a6f14be32fe28adba18e1739599d04904a0624ce. Evidence: evidence/database/migrations.md, evidence/database/preflight.json, evidence/database/test-results.json.

## 2026-11-17T18:39:25.553Z — P04-T02
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T19:39:05.625Z — P04-T02
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T19:39:05.744Z — P04-T02
- VERIFYING → DONE. Code commit: d0ac8e1574ab093a0f950c0351fb38b9ab5d0d98. Evidence: evidence/api/session.md, evidence/api/p04-session-results.json, evidence/api/p04-session-environment.json.

## 2026-11-17T19:39:05.783Z — P04-T03
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T19:39:52.155Z — P02-T04
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T19:39:52.223Z — P02-T04
- VERIFYING → DONE. Code commit: c15b7a11123d9833ba18ebacd0871df29161f636. Evidence: evidence/assets/generation-review.json, execution/assets-state.json, execution/assets-ledger.jsonl.

## 2026-11-17T19:39:52.263Z — P02-T05
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T20:00:08.390Z — P03-T04
- DONE → PENDING. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: in progress.

## 2026-11-17T20:00:08.456Z — P03-T03
- DONE → FAILED_REPAIR. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: in progress.

## 2026-11-17T20:00:08.556Z — P02-T05
- IN_PROGRESS → FAILED_REPAIR. Evidence: in progress.

## 2026-11-17T20:10:20.270Z — P03-T02
- DONE → VERIFYING. Code commit: 2ee70a079eb3378da7d2450247a188d7adbb64fb. Evidence: in progress.

## 2026-11-17T20:10:20.541Z — P03-T02
- VERIFYING → DONE. Code commit: 6a011cb7ce254d6e41a1d486ef848b958192e60e. Evidence: evidence/ui/reader-core.md, tests/unit/reader-core.test.ts, evidence/assets/integration-final-results.json.

## 2026-11-17T20:10:20.581Z — P03-T03
- FAILED_REPAIR → VERIFYING. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: in progress.

## 2026-11-17T20:10:20.610Z — P03-T03
- VERIFYING → DONE. Code commit: 6a011cb7ce254d6e41a1d486ef848b958192e60e. Evidence: evidence/ui/renderer.md, evidence/assets/integration-final-results.json.

## 2026-11-17T20:10:20.650Z — P03-T04
- PENDING → IN_PROGRESS. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: in progress.

## 2026-11-17T20:10:20.691Z — P03-T04
- IN_PROGRESS → VERIFYING. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: in progress.

## 2026-11-17T20:10:20.720Z — P03-T04
- VERIFYING → DONE. Code commit: 6a011cb7ce254d6e41a1d486ef848b958192e60e. Evidence: evidence/ui/preferences.md, evidence/assets/integration-final-results.json.

## 2026-11-17T20:10:20.759Z — P02-T05
- FAILED_REPAIR → VERIFYING. Evidence: in progress.

## 2026-11-17T20:10:20.789Z — P02-T05
- VERIFYING → DONE. Code commit: 6a011cb7ce254d6e41a1d486ef848b958192e60e. Evidence: evidence/assets/optimization.md, evidence/assets/optimization-review.json, evidence/assets/final-verification.txt, evidence/assets/integration-final-results.json.

## 2026-11-17T20:31:14.808Z — P04-T03
- IN_PROGRESS → FAILED_REPAIR. Evidence: in progress.

## 2026-11-17T20:37:51.039Z — P04-T03
- FAILED_REPAIR → VERIFYING. Evidence: in progress.

## 2026-11-17T20:37:51.143Z — P04-T03
- VERIFYING → DONE. Code commit: be7e6e502630e5e4c8f934c71452c75dc923d76b. Evidence: evidence/api/state.md, evidence/api/p04-state-results.json, evidence/database/p04-repository-results.json.

## 2026-11-17T20:37:51.186Z — P04-T04
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T20:50:33.853Z — P05-T01
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17 — P04-T04 partial maintenance checkpoint
- Code4de6497: deletion/cascade/cookie expiry/real outage/cleanup independently implemented and verified. DB15/API22 passed, production build/lint/boundaries/actual cleanup passed. Initial outage fixture failure preserved and corrected without weakening assertions. Feedback day boundary remains PENDING_USER; task not DONE. Continue P05-T01 independently.

## 2026-11-17T21:05:23.929Z — P03-T04
- DONE → FAILED_REPAIR. Code commit: 6a011cb7ce254d6e41a1d486ef848b958192e60e. Evidence: in progress.

## 2026-11-17T21:11:47.328Z — P03-T03
- DONE → FAILED_REPAIR. Code commit: 6a011cb7ce254d6e41a1d486ef848b958192e60e. Evidence: in progress.

## 2026-11-17T21:20:53.748Z — P03-T03
- FAILED_REPAIR → VERIFYING. Code commit: 6a011cb7ce254d6e41a1d486ef848b958192e60e. Evidence: in progress.

## 2026-11-17T21:20:53.777Z — P03-T03
- VERIFYING → DONE. Code commit: 231acac809c2965de19ac86c3573eeb62ada71fe. Evidence: evidence/qa/p05-sync.md, evidence/qa/p05-sync-chromium-results.json.

## 2026-11-17T21:20:53.817Z — P03-T04
- FAILED_REPAIR → VERIFYING. Code commit: 6a011cb7ce254d6e41a1d486ef848b958192e60e. Evidence: in progress.

## 2026-11-17T21:20:53.846Z — P03-T04
- VERIFYING → DONE. Code commit: 231acac809c2965de19ac86c3573eeb62ada71fe. Evidence: evidence/qa/p05-sync.md, evidence/qa/p05-sync-chromium-results.json.

## 2026-11-17T21:20:53.885Z — P05-T01
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T21:20:53.915Z — P05-T01
- VERIFYING → DONE. Code commit: 231acac809c2965de19ac86c3573eeb62ada71fe. Evidence: evidence/qa/p05-sync.md, evidence/qa/p05-sync-index.json, evidence/qa/p05-sync-chromium-results.json, evidence/qa/p05-sync-webkit-results.json.

## 2026-11-17T21:20:53.955Z — P05-T02
- PENDING → IN_PROGRESS. Evidence: in progress.

## P05-T01 verification checkpoint
- Code231acac. Unit66/66, Chromium32/32, WebKit sync10/10; production standalone build/lint/boundaries passed. Desktop/mobile settings/reader screenshots actually opened. P03-T03/T04 reopened after integration regressions and reverified against the new full Chromium suite; D-P05-001/002 resolved. P04 feedback boundary remains pending; no product-ready/public-ready claim. P05-T02 begins real library/bookmark integration.

## 2026-11-17T21:38:14.034Z — P01-T03
- DONE → FAILED_REPAIR. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: in progress.

## 2026-11-17T21:38:14.064Z — P03-T03
- DONE → FAILED_REPAIR. Code commit: 231acac809c2965de19ac86c3573eeb62ada71fe. Evidence: in progress.

## 2026-11-17T21:38:14.093Z — P03-T04
- DONE → FAILED_REPAIR. Code commit: 231acac809c2965de19ac86c3573eeb62ada71fe. Evidence: in progress.

## 2026-11-17T21:41:59.393Z — P05-T01
- DONE → FAILED_REPAIR. Code commit: 231acac809c2965de19ac86c3573eeb62ada71fe. Evidence: in progress.

## P05-T02 implementation / WebKit repair checkpoint (not DONE)
- Actual library/story+quote desired-state bookmarks implemented; Chromium37 passed before latest focus/storage repairs, focused WebKit library5 passed. Full WebKit first35/37 exposed dialog opener focus and rapidfont/mode anchor defects. Explicit public refs/preventScroll repaired focus and one focused anchor run; a subsequent full run36/37 still exposed intermittent anchor restoration. Write-only storage-denial refresh also exposed and repaired (preserve current in-memory selection when no successful stored cache exists); unit68 passed. No tests skipped/thresholds relaxed. Current active diagnostic captures30 WebKit frames after modal close to locate remaining reflow cause.
- P01-T03/P03-T03/P03-T04/P05-T01 reopened FAILED_REPAIR. P05-T02 stays IN_PROGRESS. Geometry test added44px targets and zero body/tooltip overlap; desktop tooltip overlap discovered by actually opening screenshot and fixed by gutter placement; mobile control remains in a separate flow row.
- Further required P05-T03 audit candidate: current reset marker is written before DELETE completes; another tab currently interprets that early marker as deleted. Add a delayed-failed DELETE two-tab reproduction and distinguish pending/failed/confirmed-erased reset phases before claiming complete deletion UI. Feedback day boundary remains pending user choice; no policy invented.

## 2026-11-17T21:58:04.171Z — P01-T03
- FAILED_REPAIR → VERIFYING. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: in progress.

## 2026-11-17T21:58:04.200Z — P01-T03
- VERIFYING → DONE. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: evidence/qa/p05-library.md, evidence/qa/p05-library-webkit-results.json.

## 2026-11-17T21:58:04.238Z — P03-T03
- FAILED_REPAIR → VERIFYING. Code commit: 231acac809c2965de19ac86c3573eeb62ada71fe. Evidence: in progress.

## 2026-11-17T21:58:04.267Z — P03-T03
- VERIFYING → DONE. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: evidence/qa/p05-library.md, evidence/qa/p05-library-chromium-results.json, evidence/qa/p05-library-webkit-results.json.

## 2026-11-17T21:58:04.306Z — P03-T04
- FAILED_REPAIR → VERIFYING. Code commit: 231acac809c2965de19ac86c3573eeb62ada71fe. Evidence: in progress.

## 2026-11-17T21:58:04.334Z — P03-T04
- VERIFYING → DONE. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: evidence/qa/p05-library.md, evidence/qa/p05-library-chromium-results.json, evidence/qa/p05-library-webkit-results.json.

## 2026-11-17T21:58:04.374Z — P05-T01
- FAILED_REPAIR → VERIFYING. Code commit: 231acac809c2965de19ac86c3573eeb62ada71fe. Evidence: in progress.

## 2026-11-17T21:58:04.402Z — P05-T01
- VERIFYING → DONE. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: evidence/qa/p05-library.md, evidence/qa/p05-library-chromium-results.json, evidence/qa/p05-library-webkit-results.json.

## 2026-11-17T21:58:04.440Z — P05-T02
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T21:58:04.468Z — P05-T02
- VERIFYING → DONE. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: evidence/qa/p05-library.md, evidence/qa/p05-library-index.json.

## 2026-11-17T21:58:04.506Z — P06-T03
- PENDING → IN_PROGRESS. Evidence: in progress.

## P05 library final checkpoint
- Code55cf933, priorWIP6416cfd. Actual native WebKit pre-click90px scroll proven from diagnostic trace; root scroll-padding moved to body anchors, original full WebKit37/37 and Chromium37/37 now pass. Targeted WebKit library5/5 after final honest empty-status wording. Unit68, build/Storybook/lint/boundaries passed.6 final UI screenshots actually opened and hashed. P01/P03/sync re-opened checks restoredDONE; libraryDONE,19/33. P06-T03 begins. Peer deletion-reset pending/failed-phase audit remains explicit independent P05-T03 work; feedback day boundary remains unanswered, no product readiness claim.

## 2026-11-17T22:15:54.431Z — P06-T03
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-17T22:15:54.461Z — P06-T03
- VERIFYING → DONE. Code commit: 82e895a99be03ef8bb64b918a89134fc3808bd79. Evidence: evidence/package-consumer/README.md, evidence/package-consumer/result.json, evidence/package-consumer/index.json.

## P06-T03 verified external consumer checkpoint
- Code82e895a,20/33DONE. Actual5publictarballs, owned externaltemp React/Vite install+frozenlock/typecheck/build, canonical module/dependency checks, Chromium/WebKit2/2. Gallery1each+axe0,4screensactuallyopened, shareablelocalstaticarchivehash recorded. Initial strictTS template failure and config-relative report location corrected/preserved; producer validates actualbrowserreportandatomiccurrentstatus. No npm/externalpublication/paidAPI. NextP09readonlypreflightand independentdeletionphaseaudit; feedback day-boundary stillPENDING_USER.

## 2026-11-17T22:17:25.206Z — P09-T01
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-17T22:19:59.712Z — P09-T01
- IN_PROGRESS → BLOCKED_EXTERNAL. Evidence: evidence/deploy/provider-access.json, evidence/deploy/preflight.json.

## 2026-11-17T22:27:33.921Z — P05-T01
- DONE → FAILED_REPAIR. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: in progress.

## 2026-11-17T22:45:00.474Z — P05-T02
- DONE → FAILED_REPAIR. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: in progress.

## 2026-11-17T22:45:00.502Z — P03-T04
- DONE → VERIFYING. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: in progress.

## 2026-11-17T23:20:08.044Z — P03-T04
- VERIFYING → DONE. Code commit: 4e1df9e917b646ba2fd6342fba828d38e061adc7. Evidence: evidence/qa/p05-deletion-repair.md, evidence/qa/p05-deletion-final-chromium-results.json, evidence/qa/p05-deletion-final-webkit-results.json.

## 2026-11-17T23:20:08.083Z — P05-T01
- FAILED_REPAIR → VERIFYING. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: in progress.

## 2026-11-17T23:20:08.111Z — P05-T01
- VERIFYING → DONE. Code commit: 4e1df9e917b646ba2fd6342fba828d38e061adc7. Evidence: evidence/qa/p05-deletion-repair.md, evidence/qa/p05-deletion-index.json.

## 2026-11-17T23:20:08.149Z — P05-T02
- FAILED_REPAIR → VERIFYING. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: in progress.

## 2026-11-17T23:20:08.177Z — P05-T02
- VERIFYING → DONE. Code commit: 4e1df9e917b646ba2fd6342fba828d38e061adc7. Evidence: evidence/qa/p05-deletion-repair.md, evidence/qa/p05-deletion-index.json.

## Deletion synchronization repair checkpoint
- Code4e1df9e. D-P05-006 false peer-deletion claim and D-P05-007 stale pagehide cache resurrection both reproduced with real browser/database workflows, fixed, same tests passed. Phase-aware unique markers, pre-local-write guard, retained queue/retry, explicit same-epoch cancellation and local-removal/invalid-response failures covered. Unit77/77, fullChromium41/41, fullWebKit41/41, productionbuild/typecheck/lint/boundariespassed; beforeJPEGsand4afterPNGsactuallyopened. ReopenedP03-T04/P05-T01/T02 restoredDONE. P05-T03stillPENDINGfeedbackdayboundary; independentcompletion/privacywork next. P09-T01BLOCKED_EXTERNALactualprovider403; no authorization/releaseattempt. Testcapturepathsnowwritecurrent/ so curatedhashescannotbeoverwritten bylaterfullruns; preserved/restoredouroneself-generatedimmutablePNGonly.

## 2026-11-18T00:09:19.534Z — P05-T01
- DONE → VERIFYING. Code commit: 4e1df9e917b646ba2fd6342fba828d38e061adc7. Evidence: in progress.

## 2026-11-18T00:50:06.311Z — P05-T01
- VERIFYING → DONE. Code commit: 87cb42f74f09166e0e1ee38e991d077893f29f42. Evidence: evidence/qa/p05-completion.md, evidence/qa/p05-completion-index.json, evidence/qa/p05-sync.md, evidence/qa/p05-deletion-repair.md.

## 2026-11-18T00:59:56.758433+00:00 — Independent P06 navigation baseline
- Actual nine production Lighthouse runs with fresh owned DB and fixed4xCPU/network: navigation budgets pass. Evidence evidence/performance/navigation-baseline/index.json. Collector 9438e8486297f7e471a7c0313ceb798fc0ea2c22. No full perf/whole-task/readiness claim; interaction/leak/visual/security still required.

## 2026-11-18T01:15:34.074041+00:00 — Independent performance gates verified; managed audit tool unavailable
- pnpm test:perf actual exit0:9production Lighthouse runs+4browser checks including20mounts in each engine, real fresh DB, image/resource budgets. Producer ced23d253ad9da85915e723f12f996de4e870d9e. Curated evidence/performance/p06-lab-20261118/index.json. P06-T02 stays PENDING due prerequisites;20/33DONE unchanged.
- Managed security Standard scan could not start Python helper; no scan ID/source audit/PASS invented, no global settings/restart attempted. Blocker evidence/security/managed-scan-preflight.json. Local negative testing/visual/CI can continue.

## 2026-11-18T01:30:47.155Z — P01-T03
- DONE → FAILED_REPAIR. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: evidence/visual/card-summary-before/index.json.

## 2026-11-18T01:30:47.185Z — P06-T03
- DONE → FAILED_REPAIR. Code commit: 82e895a99be03ef8bb64b918a89134fc3808bd79. Evidence: evidence/visual/card-summary-before/index.json.

## 2026-11-18T01:35:38.904124+00:00 — D-P06-001 shared card summary repaired
- Four actually opened home captures showed3–8line summaries contrary to the2line contract. Global StoryCard CSS now clamps2lines; full text stays on the introduction page. Same4aftercaptures opened and actualgeometry assertions pass in9/9visualtests (4Chromium sizes+WebKit390).
- Build/lint/Storybook pass; actual5tarball external consumer repacked and Chromium/WebKit2/2pass. P01-T03/P06-T03 reopened for this shared-package change and can restore after verifying evidence. Code 16a7018fdd5d56536e59d83859cf8092b343fbe2.
- All86captures generated and copied to immutable evidence/visual/16a7018fdd5d56536e59d83859cf8092b343fbe2; only6postfix images opened so far. Index says REVIEW_IN_PROGRESS, not fullvisualPASS; native200%stillblocked byMaclocked. Initial failures were fixture closure, heading-vs-section/portrait locator andSafariOption-Tab behavior; preservedreports, functional assertions retained.

## 2026-11-18T01:35:39.013Z — P01-T03
- FAILED_REPAIR → VERIFYING. Code commit: 55cf9330154d0bff40d754c20f37515c8c906ff8. Evidence: evidence/visual/card-summary-repair.json.

## 2026-11-18T01:35:50.788Z — P01-T03
- VERIFYING → DONE. Code commit: 16a7018fdd5d56536e59d83859cf8092b343fbe2. Evidence: evidence/visual/card-summary-repair.json, evidence/package-consumer/index.json.

## 2026-11-18T01:35:50.828Z — P06-T03
- FAILED_REPAIR → VERIFYING. Code commit: 82e895a99be03ef8bb64b918a89134fc3808bd79. Evidence: evidence/visual/card-summary-repair.json.

## 2026-11-18T01:35:50.857Z — P06-T03
- VERIFYING → DONE. Code commit: 16a7018fdd5d56536e59d83859cf8092b343fbe2. Evidence: evidence/package-consumer/README.md, evidence/package-consumer/result.json, evidence/package-consumer/index.json, evidence/visual/card-summary-repair.json.

## 2026-11-18T01:44:06.088Z — P01-T03
- DONE → FAILED_REPAIR. Code commit: 16a7018fdd5d56536e59d83859cf8092b343fbe2. Evidence: evidence/visual/reader-reflow-before-gap-results.json.

## 2026-11-18T01:44:06.117Z — P03-T04
- DONE → FAILED_REPAIR. Code commit: 4e1df9e917b646ba2fd6342fba828d38e061adc7. Evidence: evidence/visual/reader-reflow-before-gap-results.json.

## 2026-11-18T01:44:06.145Z — P06-T03
- DONE → FAILED_REPAIR. Code commit: 16a7018fdd5d56536e59d83859cf8092b343fbe2. Evidence: evidence/visual/reader-reflow-before-gap-results.json.

## 2026-11-18T01:45:53.540729+00:00 — D-P06-002 mobile toolbar focus overlap
- Actually opened plain/reduced390px captures: settings focus outline crosses save-status text after Escape. Negative status-row margin was the cause; changed -4px to+4px (mobile row height+8px). Added actual focused-outline/status bounding-box assertion. SharedUI/settings/package validations reopened; do not mark repaired before newchecks.
- Expanded visual checks from9to14 to cover reader/dialog keyboard focus at ALL4widths+WebKit. Initial expanded run13/14: WebKit plainTab did not reach close due defaultSafari traversal. Test now uses officialOption-Tab consistently with public-pagecheck, without OS preference changes. Actual failure report evidence/visual/reader-reflow-before-gap-results.json.

## 2026-11-18T01:50:52.518Z — P01-T03
- FAILED_REPAIR → VERIFYING. Code commit: 16a7018fdd5d56536e59d83859cf8092b343fbe2. Evidence: in progress.

## 2026-11-18T01:50:52.549Z — P01-T03
- VERIFYING → DONE. Code commit: 8c498ed1b093f10e8b99d947d55e849362ec2082. Evidence: evidence/visual/card-summary-repair.json, evidence/visual/toolbar-gap-repair.json, evidence/package-consumer/index.json.

## 2026-11-18T01:50:52.586Z — P03-T04
- FAILED_REPAIR → VERIFYING. Code commit: 4e1df9e917b646ba2fd6342fba828d38e061adc7. Evidence: in progress.

## 2026-11-18T01:50:52.615Z — P03-T04
- VERIFYING → DONE. Code commit: 8c498ed1b093f10e8b99d947d55e849362ec2082. Evidence: evidence/visual/toolbar-gap-repair.json, evidence/qa/p06-gap-chromium-results.json, evidence/qa/p06-gap-webkit-results.json.

## 2026-11-18T01:50:52.653Z — P06-T03
- FAILED_REPAIR → VERIFYING. Code commit: 16a7018fdd5d56536e59d83859cf8092b343fbe2. Evidence: in progress.

## 2026-11-18T01:50:52.684Z — P06-T03
- VERIFYING → DONE. Code commit: 8c498ed1b093f10e8b99d947d55e849362ec2082. Evidence: evidence/package-consumer/README.md, evidence/package-consumer/result.json, evidence/package-consumer/index.json, evidence/visual/toolbar-gap-repair.json.

## 2026-11-18T01:57:05.673Z — P05-T02
- DONE → FAILED_REPAIR. Code commit: 4e1df9e917b646ba2fd6342fba828d38e061adc7. Evidence: evidence/visual/8c498ed1b093f10e8b99d947d55e849362ec2082/library-390x844-paper-full.png.

## 2026-11-18T02:02:13.094Z — P05-T02
- FAILED_REPAIR → VERIFYING. Code commit: 4e1df9e917b646ba2fd6342fba828d38e061adc7. Evidence: in progress.

## 2026-11-18T02:02:13.123Z — P05-T02
- VERIFYING → DONE. Code commit: 91fee84a58483b97c72e5964c1ec498e9bc0e9eb. Evidence: evidence/visual/progress-bar-repair.json, evidence/qa/p06-progress-chromium-results.json, evidence/qa/p06-progress-webkit-results.json, evidence/qa/p05-library.md.

## 2026-11-18T02:39:51.063167+00:00 — Actual visual review complete; guarded gate passes
- App91fee84 fixes native library max100. Actual negative bar reproduction expected.36received1 preserved; library5/5eachengine+visual14/14afterfix. D-P06-003RESOLVED, P05-T02restoredDONE;20/33. No publicpackageAPIchange/repackneeded for this app-only call.
- Checker 2e4f2df31a98c094e0a305fd6bed30d22fed6cfd validates96actually reviewed frames/min11/12/no0, source/check fingerprints/build id/browser-report+PNGhashes. Default visual14/14 actual run passed, verify-reviewpassed,8negativeevidenceguards rejected bad inputs. New capture-case tooltip/all-paragraph intersection0 and focusedtargethit-tests passed. Native200%stillblocked, nohumanWCAG/real-deviceclaims.
- Immutable evidence/visual/verified-91fee84/index.json and96photos/index under91fee84. Root visual scope pass does NOTmark P06-T01DONE/nativezoom/productReady. Remaining independent securitynegative/CI/container/publicdocs/fullcollector work continues.

## 2026-11-18T03:15:54.495Z — P03-T01
- DONE → IN_PROGRESS. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: in progress.

## 2026-11-18T03:15:54.548Z — P04-T01
- DONE → IN_PROGRESS. Code commit: a6f14be32fe28adba18e1739599d04904a0624ce. Evidence: in progress.

## 2026-11-18T03:59:45.340222+00:00 — Independent CI/container runtime preparation
- Dedicated Docker CI PostgreSQL service uses UUID/workspace labels/private environment files/explicit database comment; existing dev service untouched. prepare-test creates random separate noinherit/nonowner role;14actual marker/privilege/no-secret/masked-export checks pass; real CI DB15/15/API22/22. No hostedGitHubworkflow run.
- Official Node24image digest verified/pulled; actual runtime24.22.3 UID1000. Actual standaloneDockerbuild+13browser/API/SQL/isolation/restart checks PASS; image has no.env/privatebriefing/.git; application removed afterward. Host Node24.5 unchanged.
- Pure runtime configuration validator shared with HTTP cookie policy, Next register hook and tool/Docker entry guards. Unit87/build/type/lint/boundaries andfullChrome44/WebKit44passed. NewrawNextnegative startup initiallykept500processalive; reproducedandarchivedD-P08-001. Explicitnodejsfatalexit fixeditwithoutweakeningassertions: actual12startupchecksPASS,includingcoldDBunavailable/public36beatSSR200/readiness503.
- Addedrealdbprepare/CIservice/container/startupcommands. Rootpackage/appinstrumentationchanges deliberatelyinvalidatedoldvisualfingerprint; freshfinalrender/hashreviewtransfer requiredafterallinfrastructurechanges. Dockerrebuildcurrentcodeinprogress. No model/permissions/globalNode/accountsettingschanged,no paidAPI/push/publicdeploy.

## 2026-11-18T04:06:01.393Z — P03-T01
- IN_PROGRESS → VERIFYING. Code commit: b8bac1007259e2792282793ad9211cd3bed018ed. Evidence: in progress.

## 2026-11-18T04:06:01.422Z — P03-T01
- VERIFYING → DONE. Code commit: 675d1c28687f15491047a161205359ebb8f2db16. Evidence: evidence/container/README.md, evidence/container/index.json, evidence/ci/startup-chromium-results.json, evidence/ci/startup-webkit-results.json.

## 2026-11-18T04:06:01.459Z — P04-T01
- IN_PROGRESS → VERIFYING. Code commit: a6f14be32fe28adba18e1739599d04904a0624ce. Evidence: in progress.

## 2026-11-18T04:06:01.488Z — P04-T01
- VERIFYING → DONE. Code commit: 675d1c28687f15491047a161205359ebb8f2db16. Evidence: evidence/container/README.md, evidence/container/index.json, evidence/ci/api-results.json, evidence/ci/prepare-test.json.

## 2026-11-18T04:48:53.175012+00:00 — Full automatic sweep and blocked release handoff
- Full strict dacef08e483dffc604530d7b9931b668ab558462:19actual suites allPASS,95unit/15DB/22API/44Chromium/44WebKit/2a11y,9cold+4browser performance,14visual/96reviewedframes. Strict exits2 solely for decision/manual blockers. First collector cwd/unexecuted-subcase error preserved with erratum; D-P08-003 resolved.
- Latest accepted code 453bdd7df1d73f424bca9051e62d798664488adf; three tooling-only followups have lint/security/10visualnegative/4deployguard proofs. App sourceFingerprint unchanged; full sweep not falsely reattributed to newer checker code. Docker rebuild f82d333+13realSQL/browser/restart checks, latest image opened.
- QA57reconciled50automatic/2agent/3partial/2blocked; human0. All observed defects resolved.20/33task count retained; pending successor evidence attached without bypassing DAG.
- Owned temporary CI databases0, exact ownedCIcontainer/volume/privatefiles removed; existing devPG retained. Latest3100preview ready200 with both36beatSSR. No publication/paid API/new images/globalpermissions/agents. Public5docs selected, originalREADME/privateinputs preserved.
- Remaining actual conditions: feedback day choice, native200%afterMacunlock, managedStandardscan helper recovery, approved public target/provider access. All independent preparation saved; no background work promise.

## 2026-11-18T04:53:51.460079+00:00 — Final versioned privacy receipt
- Accepted code f90d32ec82f805da7c00b43bc2adbe555c38a712. Privacy source set restricted to versioned public inputs (including release documentation), excluding local Python cache/untracked original tooling docs. Real27unit/22API/5static checks and lint passed; private names/credentials not printed. Product source still equals full sweep; no additional product/asset change or readiness claim.

## 2026-11-18T06:24:45.999605+00:00 — Feedback day policy explicitly approved
- User selected Asia/Seoul midnight. Decision ledger and project decision document updated; P04-T04 decision blocker removed. Existing5/story/session/day remains; transaction/API/UI/realDB boundary and concurrency tests now proceed.

## 2026-11-18T06:43:53.578Z — P04-T04
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-18T06:43:53.609Z — P04-T04
- VERIFYING → DONE. Code commit: d1247234277cec4332a0e579f72889dc272a2446. Evidence: evidence/feedback/backend/index.json, evidence/feedback/backend/README.md.

## 2026-11-18T06:43:53.650Z — P05-T03
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-18T07:30:28.489Z — P05-T02
- DONE → FAILED_REPAIR. Code commit: 91fee84a58483b97c72e5964c1ec498e9bc0e9eb. Evidence: in progress.

## 2026-11-18T07:30:28.519Z — P05-T01
- DONE → FAILED_REPAIR. Code commit: 87cb42f74f09166e0e1ee38e991d077893f29f42. Evidence: in progress.

## 2026-11-18T07:30:28.547Z — P04-T04
- DONE → FAILED_REPAIR. Code commit: d1247234277cec4332a0e579f72889dc272a2446. Evidence: in progress.

## 2026-11-18T07:30:28.576Z — P04-T03
- DONE → FAILED_REPAIR. Code commit: be7e6e502630e5e4c8f934c71452c75dc923d76b. Evidence: in progress.

## 2026-11-18T07:30:28.605Z — P04-T02
- DONE → FAILED_REPAIR. Code commit: d0ac8e1574ab093a0f950c0351fb38b9ab5d0d98. Evidence: in progress.

## 2026-11-18T07:51:56.221Z — P04-T02
- FAILED_REPAIR → VERIFYING. Code commit: d0ac8e1574ab093a0f950c0351fb38b9ab5d0d98. Evidence: in progress.

## 2026-11-18T07:51:56.250Z — P04-T02
- VERIFYING → DONE. Code commit: f415ffa792b8d106f10040834e93cf00f2d2ad2b. Evidence: evidence/security/network-isolation-repair/index.json.

## 2026-11-18T07:51:56.289Z — P04-T03
- FAILED_REPAIR → VERIFYING. Code commit: be7e6e502630e5e4c8f934c71452c75dc923d76b. Evidence: in progress.

## 2026-11-18T07:51:56.319Z — P04-T03
- VERIFYING → DONE. Code commit: f415ffa792b8d106f10040834e93cf00f2d2ad2b. Evidence: evidence/security/network-isolation-repair/index.json, evidence/feedback/backend/index.json.

## 2026-11-18T07:51:56.357Z — P04-T04
- FAILED_REPAIR → VERIFYING. Code commit: d1247234277cec4332a0e579f72889dc272a2446. Evidence: in progress.

## 2026-11-18T07:51:56.386Z — P04-T04
- VERIFYING → DONE. Code commit: f415ffa792b8d106f10040834e93cf00f2d2ad2b. Evidence: evidence/security/network-isolation-repair/index.json, evidence/feedback/backend/index.json.

## 2026-11-18T09:30:20.377Z — P05-T01
- FAILED_REPAIR → VERIFYING. Code commit: 87cb42f74f09166e0e1ee38e991d077893f29f42. Evidence: in progress.

## 2026-11-18T09:30:20.408Z — P05-T01
- VERIFYING → DONE. Code commit: ffcdf3470be2f0a2a5ae4406fc96ec8d23018346. Evidence: evidence/feedback/verification-index.json.

## 2026-11-18T09:30:20.456Z — P05-T02
- FAILED_REPAIR → VERIFYING. Code commit: 91fee84a58483b97c72e5964c1ec498e9bc0e9eb. Evidence: in progress.

## 2026-11-18T09:30:20.487Z — P05-T02
- VERIFYING → DONE. Code commit: ffcdf3470be2f0a2a5ae4406fc96ec8d23018346. Evidence: evidence/feedback/verification-index.json.

## 2026-11-18T09:30:20.529Z — P05-T03
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-18T09:30:20.559Z — P05-T03
- VERIFYING → DONE. Code commit: ffcdf3470be2f0a2a5ae4406fc96ec8d23018346. Evidence: evidence/feedback/verification-index.json, evidence/feedback/backend/index.json.

## 2026-11-18T09:30:20.601Z — P06-T01
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-18T09:30:20.643Z — P06-T01
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-18T09:30:20.674Z — P06-T01
- VERIFYING → DONE. Code commit: ffcdf3470be2f0a2a5ae4406fc96ec8d23018346. Evidence: evidence/feedback/verification-index.json, evidence/responsive/native-zoom-blocker.json.

## 2026-11-18T09:30:20.714Z — P06-T02
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-18T09:30:20.755Z — P06-T02
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-11-18T09:30:20.785Z — P06-T02
- VERIFYING → DONE. Code commit: ffcdf3470be2f0a2a5ae4406fc96ec8d23018346. Evidence: evidence/feedback/verification-index.json.

## 2026-11-18T09:30:20.826Z — P06-T04
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-11-18T09:30:20.867Z — P06-T04
- IN_PROGRESS → BLOCKED_EXTERNAL. Evidence: in progress.

## 2026-11-18T09:42:42.190770+00:00 — KST feature verification and external handoff
- UserapprovedKSTmidnight implemented and tested; productf415, QAe6, finalfull4f. Taskledger24/33. Native200%actualUI/keyboard and100%restorePASS; nohumanreviews.
- Final19suite run:18commands0, visual2for1new14pixelrounded-edgevariant. Rawfullresult preserved; actualnewimage opened and samecaptureverify+10negativeguards passed separately. Unit105/DB23/API25/Chrome47/LinuxWK47/a11y2, performance9+4, consumer2/startup12, Docker13 all actuallyexecuted. No skips/assertionweakening.
- Finalpublicdocsprivacy31unit/25API/5checksPASSafterreportchanges. Exactpostfullandfailureproofsretained; nozero-finding/sealedsourceauditclaim.
- OwnedCI0testDB/0QAcontainers verified then exactservice/volume/privatefiles removed; devDB+latest3100preview preserved. Publictarget403andnativecanonicalIDconflict remain; successorDAGpending, noLOCAL/PUBLICREADY.

## 2026-11-18 — 공개 검증 브랜치

기존 공개 커밋을 기준으로 CI 변경과 제품 QA 요약을 선별했습니다. 로컬 업무 기록은 29/33이며, 원격 CI는 해당 Actions 실행과 아티팩트에서 별도로 확인합니다.

## 2026-12-01T16:37:54+09:00 — 홈 소개 문구의 첫 스크롤 연출

- Codex가 2026-12-01 16:12:33 KST에 `82f2bee`를 기준으로 `codex/editorial-reveal-once`에서 시작했습니다. 수정 전에는 첫 공개를 마치고 위로 스크롤하면 글자가 다시 잘렸습니다.
- 타임라인이 일부 공개를 거쳐 끝나면 스크롤 트리거를 정리합니다. 새로고침 중 브라우저가 복원한 위치에서 마지막 프레임이 표시될 수 있어 회귀 검사에서 실제 일부 공개까지 기다린 뒤 재생 완료를 확인했습니다.
- 코드 커밋 `e16d77a2eb2cf532ccd20d019389df2d9b850895`의 빌드, lint, 경계 검사와 Chromium·Linux WebKit 관련 각 11건이 통과했습니다. 새 회귀는 엔진별로 3회 통과했습니다. Chrome 화면에서 역스크롤 후 전체 문장 표시와 움직임 줄이기 동작을 확인했습니다.
- 로컬 검증 기록은 `artifacts/private/editorial-reveal/verification.json`에 있습니다. SHA-256은 `15dccc0cb2af32c2b7f274a4fced95b02838be37e29612d5798230e794ff3a04`입니다. 테스트용 PostgreSQL 환경은 정리했습니다.

## 2026-12-01T18:21:47+09:00 — 홈 탐색과 페이지 문구 정리

- Codex가 2026-12-01 18:05:01 KST에 `db11fad`를 기준으로 `codex/remove-home-skip-link`에서 시작했습니다. 홈의 연출 건너뛰기, 가로 미리보기, 읽기 모드 소개를 제거하고 안내 페이지 문구를 갱신했습니다.
- 사이트의 텍스트 링크에서 화살표를 제거하고 장르 바로가기에서 브라우저의 부드러운 스크롤과 앵커 주소를 적용했습니다. 움직임 줄이기 설정에서는 브라우저의 기본 앵커 이동을 사용합니다.
- 예정작 목록의 `THE NEXT SCENE IS YOURS`는 소스에서 마무리 카피와 홈의 `#read-now` 링크로 확인했습니다. 작업계획서와 설계 기록에는 이 블록을 대상으로 한 별도 요구사항이 기재돼 있지 않았습니다.
- 코드 커밋 `36da78fa06443fe0f5361ff509e3f4c7083c518c`의 빌드, Storybook 빌드, lint, 경계 검사와 Chromium·Linux WebKit 관련 각 23건이 통과했습니다. Chrome에서 장르 탭의 실제 스크롤 위치, 안내 문구와 320px 리더를 확인했습니다.
- 서버 패키지 빌드 뒤 소유한 임시 PostgreSQL 서비스를 다시 준비했으며, 검증 종료 후 정리했습니다. 로컬 증거는 `artifacts/private/home-skip-removal/verification.json`에 있고 SHA-256은 `c446acbaca06f76139c5de134225793c5676dc3e049bab3dd4cef2f720afb633`입니다.

## 2026-12-01T19:16:39+09:00 — 홈 예정작 마무리 블록 제거

- Codex가 2026-12-01 19:10:25 KST에 공개 `main`의 `85cd847`에서 `codex/remove-home-outro` 작업을 시작했습니다. 예정작 마지막 장르 다음에 있던 안내 문구와 되돌아가기 링크, 전용 스타일을 삭제했습니다.
- 기능 커밋 `a03ca457c8abccbfa45eadab3c494a4d2bca9979`에서 운영 빌드, Storybook 빌드, lint, 패키지 경계 검사와 Chromium·WebKit 홈 검사 각 5건이 통과했습니다. 1440×900과 390×844 화면에서 마지막 장르 탭으로 이동해 푸터까지 스크롤했고, 스크롤 진행값 100%와 섹션·푸터 사이 간격을 확인했습니다.
- 첫 시각 검사는 Chromium의 WebGL 드라이버 경고를 감지했습니다. 기존 운영 화면에서 동일한 경고 4건을 재현했고, 재검사에서 앱 오류 0건과 페이지 동작을 확인했습니다. 임시 PostgreSQL을 정리했습니다.
- 로컬 검증 기록은 `artifacts/private/home-outro-removal/verification.json`에 있으며 SHA-256은 `7b6787a1e98b9c3cbf95da823d808b935883a6aafbb99c48bad554ebb9db9bf0`입니다.

## 2026-12-01T19:31:31+09:00 — 사이트 상단 메뉴 고정

- Codex가 2026-12-01 19:25:26 KST에 홈 마지막 블록 삭제를 포함한 `f950e9c`에서 `codex/sticky-site-header` 작업을 시작했습니다. 공통 메뉴를 고정하고 프롤로그와 장르 탭의 위치를 메뉴 높이에 맞췄습니다.
- 기능 커밋 `17022680228b73b197be6c8d13da820bf648e035`의 운영 빌드, lint, 경계 검사, Chromium 44건과 WebKit 41건을 통과했습니다. 홈 스크롤과 장르 이동, 작품 소개, 탐색, 서재, 설정, 안내, 디자인 시스템, 오리지널·고전 리더를 검사했습니다. 자바스크립트가 꺼진 상태에서도 장르 앵커가 고정 메뉴 아래에 위치했습니다.
- 1024×700에서 스크롤 중 프롤로그와 상단 메뉴를, 390×844에서 상단 메뉴와 장르 탭, 리더 도구막대를 확인했습니다. 키보드로 본문 바로가기 링크가 메뉴 위에서 동작하는 것을 확인하고 임시 PostgreSQL을 정리했습니다.
- 로컬 검증 기록은 `artifacts/private/sticky-site-header/verification.json`에 있으며 SHA-256은 `8588c744f36f803f7ad2d8eadbf20ac56b8a4e5591c4da8ff6e9a2d5d30fed88`입니다.

## 2026-12-01T10:30:39.094Z — P03-T05 탐색 검색과 필터 영역 축소

- Codex가 공개 main `85cd847`에서 `codex/compact-discovery-filters`을 시작했습니다. 상태는 PENDING에서 IN_PROGRESS로 전환했습니다.
- 첫 Chromium 관련 검사 29건은 통과했습니다. Linux WebKit의 320px 화면에서는 fieldset의 legend 아래 첫 열로 필터가 몰렸고 검색 행이 화면 폭을 넘었습니다. 제목과 선택지를 일반 그리드 안에 배치하고 검색 행의 최소 너비를 제한했습니다. 상태를 FAILED_REPAIR로 전환하고 동일 검사를 다시 실행합니다.

## 2026-12-01T10:38:20.243Z — P03-T05
- VERIFYING → DONE. Code commit: a79380abcc1e8955d65ab282bf97e812fe7eba43. Evidence: WORK_LOG.md.

- 검색창과 검색 버튼을 유지하고 검색의 접근성 이름을 제공했습니다. 작은 화면의 선택지는 제목 오른쪽에서 줄바꿈하고 최소 44px 터치 영역을 확보했습니다.
- Chromium과 Linux WebKit 관련 회귀 각 29건을 통과했습니다. 키보드 장르 선택, 검색·필터 URL, 초기화, 스크립트 없는 제출과 320px 화면 폭을 확인했습니다. production build, lint와 패키지 경계 검사도 통과했습니다.
- Chromium 캡처에서 첫 작품 카드 상단 위치는 데스크톱 889→341px, 390px 모바일 872→369px, 320px 모바일 880→423px였습니다. 해당 세 화면의 axe 위반과 브라우저 콘솔 오류는 0건이었습니다.
- 로컬 검증 파일 `verification.json`의 SHA-256은 `16cdab1f25f961d18a510136ab4f9cc497cd9585866d0b09ead742038e9fcfa7`입니다.

## 2026-12-01T10:47:48.220Z — 탐색과 고정 헤더 통합 검증

- 고정 헤더가 병합된 공개 `main`의 `a713a22`를 반영했습니다. 공통 헤더와 탐색 CSS를 함께 적용하고 두 PR의 작업 기록을 보존했습니다.
- 통합 빌드에서 Chromium과 Linux WebKit 관련 검사 각 34건이 통과했습니다. 세 화면에서 스크롤 후 고정 헤더, 탐색 필터와 카드 위치를 확인했습니다. `integrated.json`의 SHA-256은 `11c3c03854f5a4dc6e9909148e816df0b98fd47ec7785a43dee3c367db5292c3`입니다.

## 2026-12-01T10:52:46.794Z — 탐색 작업 원장 단위 검사 보완

- PR 최초 실행의 브라우저와 성능 검사는 통과했습니다. `P03-T05`를 등록한 뒤 로컬 작업 분모를 30으로 고정한 단위 테스트에서 31이 반환되어 실패했습니다. 예상 분모를 실제 원장에 맞게 갱신했습니다.
- 보완 뒤 단위 검사 185건, lint와 원장 검사를 다시 통과했습니다. [실패 실행 기록](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46628634816)

- [PR #40](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/40)의 CI 검증 19개와 컨테이너 스모크 13건이 통과했습니다. 동일한 트리의 `a713a22`로 `main`에 병합했습니다. 운영 도메인에서 메뉴, 프롤로그, 장르 탭, 오리지널·고전 리더, 상태 점검 두 경로를 확인했습니다. [PR CI](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46627571995) · [Vercel 배포](https://vercel.com/miracle3days-projects/firstscene/Din269revY2kdzXcvbsnhPDiCVhd)
- 운영 스모크 증거는 `artifacts/private/sticky-site-header/publication/production-smoke.json`에 있으며 SHA-256은 `36f3b9e3611b19715de54bec2d1d84d0c6b68c5eb209f7555b713b56a0ff8bc0`입니다.

## 2026-12-01T19:51:51+09:00 — 탐색 집계 문구 정리

- Codex가 2026-12-01 19:47:31 KST에 공개 `main`의 `a713a22`에서 `codex/simplify-discovery-summary` 작업을 시작했습니다. 탐색 필터 아래의 작품 집계 줄을 화면에서 제거하고 스크린리더에 검색 결과 수를 전달합니다.
- 기능 커밋 `3b03315aa1b6f9af0651d8efd45869bdc6c61f63`의 운영 빌드, lint, 패키지 경계 검사, Chromium과 WebKit 각 29건이 통과했습니다. 1440×900과 390×844 화면에서 집계 문구가 사라지고 검색과 필터 초기화가 동작하는 것을 확인했으며, 임시 PostgreSQL을 정리했습니다.
- 운영 화면과 소스에서 탐색 소개의 편수 나열, 예정작 안내 창의 편수, 홈 장르 설명과 장식 표기, 안내의 구현·검수 현황, 서재 부제와 디자인 시스템 소개를 정리 후보로 확인했습니다.
- 로컬 검증은 `artifacts/private/discovery-copy-audit/verification.json`에 있으며 SHA-256은 `996a96ec688e22b5a07d3fb991cfedb7f556b08be6f782cbed51c1a014dcc0c3`입니다. 확인한 운영 문구는 같은 폴더의 `copy-audit.json`에 있으며 SHA-256은 `efe23630a2a94c257b504587a8ba4188d8e7e450ad0fae39861cd0641497d17c`입니다.

## 2026-12-01T20:02:54+09:00 — 공개 화면 문구와 예정작 모달 정리

- Codex가 2026-12-01 19:56:48 KST에 직전 검증 커밋 `1594df0`에서 별도 작업 폴더와 `codex/remove-redundant-site-copy` 브랜치를 만들었습니다. 기존 작업 폴더에는 미커밋 변경이 있었습니다.
- 안내의 검수 문구, 탐색과 예정작 안내의 중복 편수, 홈 예정작 소개·장식 표기, 서재 부제를 제거했습니다. 작품 소개, 오류 화면, 자바스크립트가 꺼진 서재의 ‘이야기 탐색’ 링크를 제거하고 탐색 페이지 제목을 ‘탐색’으로 줄였습니다.
- 예정작 모달에는 닫기 버튼을 오른쪽 아래에 배치했습니다. 1440×900, 390×844, 320×740에서 둘러보기 링크와 닫기 버튼 사이 24px 간격과 44px 높이의 닫기 버튼을 확인했습니다. 둘러보기 링크를 눌러 지금 읽기 필터가 선택되는 것을 확인했습니다.
- 기능 커밋 `f488d7a46b1047a545a3c6aa3415a050a947cfd4`의 운영 빌드, Storybook 빌드, lint, 패키지 경계 검사, Chromium과 WebKit 각 46건이 통과했습니다. 시각 검사에서 발견한 HTTP 401은 익명 브라우저의 세션 조회 응답임을 경로로 확인해 재검증했습니다. 임시 PostgreSQL을 정리했습니다.
- 로컬 검증 기록은 `artifacts/private/redundant-site-copy/verification.json`에 있으며 SHA-256은 `0903a6bf834154b73e1822e8aef5668caa73adab07f57b184e0a708413ae78eb`입니다.

## 2026-12-01T20:18:29+09:00 — 탐색 배치와 공개 화면 변경 통합

- [PR #41](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/41)이 병합된 `94da661`을 공개 화면 브랜치에 통합했습니다. 검색·필터 배치와 작업 원장을 함께 적용하고 탐색 집계는 스크린리더로 안내하도록 했습니다.
- 통합 커밋 `1c4e3919c24f6f2698662859764b5b6dee965104`에서 운영 빌드, lint, 패키지 경계 검사, 작업 원장 단위 검사 5건, Chromium과 WebKit 각 46건이 통과했습니다. 320px, 390px, 데스크톱에서 탐색의 필터 정렬·첫 작품 카드와 예정작 모달의 닫기 위치를 확인했습니다.
- 로컬 통합 검증은 `artifacts/private/redundant-site-copy-release/verification.json`에 있으며 SHA-256은 `f145f60513fde61eaf8e66675878397374991cdd6b43f88d6b3fd7b395215b50`입니다.

## 2026-12-01 — 뷰어 북마크 툴팁과 이탈 저장

- 포인터가 북마크를 떠났을 때 버튼 포커스만으로 툴팁이 남는 현상을 Chromium에서 재현했습니다. 포인터 클릭 후 포커스를 유지하면서 툴팁이 닫히는 화면과 키보드 탐색 시 툴팁 표시를 확인했습니다.
- 문단 변경과 탭 숨김에서 브라우저 위치를 기록합니다. 동일 문단의 200ms 저장을 없앴습니다. 새 진도는 뷰어 이탈 때 전송하고 미확정 요청은 기존 큐에서 복구합니다. 북마크·설정·완독과 첫 피드백의 명시 저장을 확인했습니다.
- 기능 커밋 `d08ece258107faca16329b8c235f621fe2d77b08`은 프로덕션 빌드, lint, 패키지 경계와 단위 185건을 통과했습니다. 실제 격리 PostgreSQL에서 Chromium·Linux WebKit 각 35건과 Chromium 성능 3건이 통과했습니다. 세션 발급 제한에 도달한 단일 배치는 제한값 그대로 격리 DB 두 묶음으로 나눴습니다. [검증](evidence/qa/reader-exit-save/index.json)

## 2026-12-02 — 탐색 필터 기본값 복귀 중 카드 겹침

- Codex가 02:52:36 KST에 공개 `99c6371`에서 `codex/discover-filter-card-motion`을 분기했습니다. 운영 Chromium과 WebKit에서 기본값 복귀 오류를 재현했습니다. 공개 예정에서 전체로 돌아갈 때 카드가 결과 영역보다 각각 318px, 328px 위로 이동했습니다.
- GSAP Flip의 절대 배치와 카드 등장 효과가 같은 요소의 `transform`을 바꿨습니다. 첫 수정에서 그리드 밖으로 튀는 현상은 사라졌지만 전환 중 기존 카드가 새 카드를 가렸습니다. 새 결과가 들어올 때 기존 카드의 배치를 먼저 확정하고 새 카드만 각자의 위치에서 움직이도록 바꿨습니다.
- 기능 커밋 `be04581f27615ff4d9e6a1ced37e1615cd911030`의 프로덕션 빌드, Storybook 빌드, lint, 패키지 경계, 단위 185건, Chromium·WebKit 각 27건이 통과했습니다. 1440px와 960px의 기본값 복귀 중 카드 위치를 매 프레임 검사했습니다. 390px 터치와 움직임 줄이기, 필터 연속 조작을 확인하고 임시 PostgreSQL을 정리했습니다.
- 워크스페이스 패키지 빌드와 DB 초기 절차를 완료한 뒤 사전 검사를 재실행했습니다. 공용 테스트 포트 충돌을 피하도록 앱 검증 포트를 변경했고, 병렬 실행 중 시간 초과한 단위 검사는 작업자 2개로 전체 재실행해 통과했습니다.
- 제품 코드의 운영 배포는 대기 상태입니다. [검증 기록](evidence/qa/discover-filter-card-motion.json)

## 2026-12-02 — 운영 탐색 필터 전환 검증

- 사용자가 요청한 순서에 따라 Vercel에서 수정 소스를 먼저 배포했습니다. 준비된 운영 빌드의 탐색과 상태 확인 응답을 검사한 뒤 공개 도메인에 연결했습니다.
- 운영 Chromium과 WebKit의 1440px·960px 화면에서 세 필터의 첫 번째 이외 옵션 9개를 각각 선택해 첫 번째 옵션으로 돌아갔습니다. 총 36회와 1,765프레임에서 카드가 결과 영역을 벗어나거나 다른 카드를 가리는 현상이 없었습니다. 매회 56편과 기본 URL을 확인했습니다. [운영 검증](evidence/deploy/discover-filter-card-motion.json)

## 2026-12-02 — UI·UX 수정

- 공개 `99c6371`에서 `codex/ux-remediation`을 분기했다. 키보드 본문 바로가기는 구조 앵커와 문단 링크를 구분하고 현재 문단으로 초점을 옮긴다. 통합 회귀에서 작품 소개 탐색 후 이전 리더의 콜백이 로컬 체크포인트를 첫 문단으로 덮는 경합을 재현했다. 현재 리더 주소에서 발생한 위치만 받아들이며, 이탈은 마지막으로 받아들인 위치를 전송한다.
- 탐색은 공개 상태와 예정작 장르의 범위를 분명히 하고, 검색 상태와 URL을 동기화했다. 데스크톱 1280×720에서 홈 오프닝 뒤 작품 목록 시작점은 2,330px에서 1,790px로 줄었다. 문장 저장 버튼을 본문 옆으로 옮기고, 실제 위치가 기록될 때 저장 상태를 표시하며, 목차와 설정에 읽기 면의 테마를 적용했다. 완독 뒤 다음 작품을 먼저 제공하고 고전 재진입 위치를 안내했다.
- 소스 `9f092b3`에서 프로덕션 빌드, lint, 패키지 경계, 단위 186건, 실제 PostgreSQL 24건, API 25건, Chromium 113건, 시각 검사 16건과 성능 브라우저 검사 4건을 통과했다. 새 시각 캡처는 104장이다. Linux WebKit의 본문 바로가기 포함 대상 배치 26건이 모두 통과했다.
- Linux WebKit 전체 실행에서 보류 범위인 홈 예정작 장르 앵커 좌표가 목표보다 약 7px 아래에 멈춘 검사 1건을 기록했다. 제목과 첫 카드는 보였다. 같은 검사 격리 반복은 기준과 수정본이 각각 3건 통과했다. 실물 기기나 사람이 참여한 평가는 이번 기록에 포함되지 않는다. [결과와 SHA-256](evidence/qa/ux-remediation/index.json)

## 2026-12-02 — 홈 예정작 대표작 5편

- 홈에서 장르별 첫 작품 1편씩을 서버 렌더링하고 ‘공개 예정작 34편 모두 보기’는 탐색의 예정작 목록으로 연결했다. 기존 다섯 `#preview-*` 주소와 `#coming-soon`의 대상은 초점을 받을 수 있는 실제 제목이다. 홈 카드의 장르 링크로 탐색에서 해당 장르의 기존 작품 수를 확인한다.
- Chromium과 WebKit에서 데스크톱 주소로 바로 열면 프롤로그의 고정 공간이 뒤늦게 생겨 제목이 화면 아래로 밀리는 현상을 재현했다. 최종 소스 `2574a75`는 프롤로그 아래의 주소를 직접 열면 정적 레이아웃을 사용한다. 일반 홈에서는 기존 데스크톱 고정 연출을 검증했다.
- 최종 소스에서 Chromium 대상 회귀 36건, 단위 186건, 운영 빌드, lint, 패키지 경계 검사를 통과했다. Linux WebKit 전체 109건과 390px·1440px 추가 위치 검수 2건을 통과했다. 390px에서 WebKit `#preview-city`의 제목 상단은 64.41px, 헤더 하단은 56px이었다. [검증과 SHA-256](evidence/qa/home-upcoming/index.json)

## 2026-12-02 — 모바일 홈 WebKit 수정 이력 통합

- 이전 공개 홈의 Linux WebKit 390×844에서 장르 구역의 상단이 목표 118px 대신 126.1875px에 멈췄습니다. `63b5ee6`에서 CSS 여백을 반영한 스크롤 목표를 직접 지정했습니다. 수정 커밋의 Linux WebKit 모바일 시나리오 8회, GitHub Actions 19개 그룹, Docker 스모크 13건이 통과했습니다.
- 최신 공개 `main` `1d0c35b`는 PR #45의 대표 예정작 목록과 기존 장르 주소를 사용합니다. 홈 개편에서 기존 장르 탭과 스크롤 코드가 제거됐습니다. 해당 홈 구현과 회귀 테스트를 유지하고 이전 수정 브랜치의 이력 및 검증 기록을 통합했습니다. [재현 및 검증](evidence/qa/home-webkit-scroll.json)

## 2026-12-02 — 아이보리 배경을 흰색으로 변경

- 공개 `ebdbe1a`를 기준으로 04:17:13 KST에 `codex/white-backgrounds`를 분기했습니다. 공통 밝은 배경과 홈 소개 구역, 오프닝 링크의 호버, 리더 툴팁에 흰색을 적용하고 디자인 원본과 생성 대비 자료를 갱신했습니다.
- `8f78a9f`의 빌드·Storybook·lint·패키지 경계 검사와 단위 186건이 통과했습니다. 두 브라우저의 1440px·390px에서 배경색 124건을 검증하고 Chromium 및 고정 Linux WebKit의 회귀 검사 각 7건을 통과했습니다.
- 호스트 macOS WebKit의 문장 북마크 Tab 초점 검사 실패를 패치 적용 전후 동일 지점에서 확인했습니다. 같은 검사는 CI와 동일한 Linux WebKit 이미지에서 통과했습니다. [검증 기록](evidence/qa/white-backgrounds.json)

## 2026-12-02 — 모바일 검색과 읽기 기본 글자 크기

- `codex/mobile-text-sizes`를 04:32:25 KST에 흰 배경 검증 브랜치에서 분기했습니다. `5020b2f`은 640px 이하의 탐색 검색창과 검색 버튼을 12px로, 오리지널과 고전의 기본 본문을 13px로 표시합니다. 데스크톱 검증값은 각각 15px, 15px, 20px입니다.
- 브라우저에 이전에 저장된 20px 값은 직접 선택 여부를 구분할 수 없어 기존 크기로 표시합니다. 설정의 ‘기본’은 화면 폭을 따르고 사용자가 선택한 18·20·22·24px은 고정값으로 유지합니다. 선택 상태는 브라우저 캐시에서 관리해 서버 저장 형식을 유지했습니다.
- 공용 `Button`의 패딩은 기본 10×18px, 큰 크기 14×24px이며 리더 툴바는 640px 이하에서 8×10px입니다. 탐색의 네이티브 검색 버튼은 공용 스타일을 사용하며 양쪽 화면에서 10×18px입니다.
- 빌드, lint, 패키지 경계, 단위 187건과 Chromium·Linux WebKit 회귀 각 38건이 통과했습니다. 320·390·640·641·1440px에서 JavaScript 없이 기본 크기와 검색·툴바 패딩을 측정하고 임시 DB를 정리했습니다. [검증 기록](evidence/qa/mobile-text-sizes.json)

## 2026-12-02 — 모바일 버튼 안쪽 여백

- 에이전트별로 공용 UI와 앱의 개별 버튼을 조사하고 수정했습니다. `6025b73`에서 640px 이하의 버튼 안쪽 여백은 해당 데스크톱 값에 0.65를 곱한 뒤 각 방향을 반올림합니다. 리더 툴바에도 공용 크기를 적용하고 44px 터치 영역을 유지했습니다.
- Linux WebKit의 최초 검증에서 네이티브 필터 초기화 버튼 상하 여백이 브라우저 기본값으로 달라졌습니다. 데스크톱 값을 2px로 명시하고 모바일 1px로 맞춰 동일한 검사를 재실행했습니다.
- Chromium과 고정 Linux WebKit 회귀 각 32건이 통과했습니다. Chromium과 WebKit의 공용 스타일 60건을 측정하고 390px 탐색 및 리더 화면을 확인했습니다. 빌드·lint·단위 187건이 통과했고 임시 DB를 정리했습니다. [검증 기록](evidence/qa/mobile-button-padding.json)

## 2026-12-02 — 모바일 탐색 검색 간격

- 기존 검색 행의 12px 간격은 모바일에서도 적용됐습니다. `6cbbc93`에서 640px 이하의 가로 간격을 12px의 65%를 반올림한 8px로 설정했습니다.
- 320·390·640px에서 실제 요소 사이 8px, 641·1440px에서 12px, 모든 검증 화면에서 검색 컨트롤 높이 52px을 확인했습니다. Chromium과 Linux WebKit 각 8건이 통과했고 임시 DB를 정리했습니다. [검증 기록](evidence/qa/mobile-search-gap.json)

## 2026-12-02 — 흰 배경과 모바일 규칙 통합 CI 보완

- PR #47의 첫 전체 검사에서 WebKit 리더 검사 1건이 실패했습니다. 고정 Linux WebKit으로 같은 검사를 여섯 번 실행해 네 번 재현했습니다. 실패 트레이스에서 서버 응답 전 스크롤 위치가 573px에서 621px로 계속 움직였고 응답 이후 650px에 도달했습니다.
- 기존 글꼴 준비 검사가 쓰던 스크롤 안정화 대기를 공용 테스트 헬퍼로 옮겼습니다. 서버 응답을 보류한 채 휠 스크롤이 끝나기를 기다리고, 실제 응답이 돌아온 뒤 기존과 같은 활성 문단을 비교합니다. 제품 코드와 원래 위치 검증은 그대로입니다.
- 두 스크롤 검사의 반복 검증은 Linux WebKit 12건과 Chromium 4건이 통과했습니다. [최초 CI](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46729589725)

- 두 번째 전체 CI에서는 리더가 초기화 중 기존 버튼을 교체할 때 패딩 검사가 데스크톱 기준을 읽었습니다. Linux WebKit 반복 12건 중 2건에서 기준이 NaN으로 기록됐고 모바일 실측은 5px이었습니다. 리더 준비 이후 데스크톱 기준을 읽고 화면 폭 변경 후 기존과 같은 정확한 패딩을 검증하도록 보완했습니다. 반복 검사는 16건 모두 통과했습니다. [두 번째 CI](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46732376195)

## 2026-12-02 — 설정 옵션 중앙 정렬

설정 화면의 소개 문구를 삭제하고 스크린리더용 읽기 설정 제목을 남겼다. 공통 ToggleGroup에 수직·수평 중앙 정렬을 적용했다. 1440px에서 옵션 11개의 패딩은 상하 11px·좌우 14px, 높이는 46.4px였다. 390px에서는 패딩 상하 7px·좌우 9px, 높이 44px를 유지하면서 글자 상하 여백을 약 10.5/17px에서 13.3/14.2px로 맞췄다. 코드 `be8d797`의 운영용 빌드와 패키지 경계, Chromium 22건, WebKit 2건을 확인했다.

## 읽기 상태 문구 및 홈 제목 — 2026-12-02

공개 main `0231516`을 기준으로 읽기 화면의 동기화 상태 표시를 숨기고 저장 실패 안내는 보존했다. 홈 작품 구역 제목을 ‘인터랙티브 소설 두 편’으로 바꿨다. 제품 커밋 `aee69fa`. 격리 PostgreSQL을 이용한 Chromium 관련 검사 41건과 lint, 타입 검사, 운영 빌드가 통과했다. 데스크톱과 모바일에서 읽기 화면과 설정 대화상자, 홈 제목을 확인했다. 운영 배포는 수행하지 않았다. 앞선 홈 소개 삭제는 별도 브랜치에 있다.

## 텍스트 효과 및 세션 통합 — 2026-12-02

`86e2b39`에서 효과 재생 시간을 기존의 1.3배로 바꾸고 나타나는 글자의 이동과 빛 번짐을 강화했다. 각 원고의 효과를 4곳에서 8곳(서서히 5·타이핑 3)으로 늘렸다. 원문과 문단 순서는 그대로이며 지정된 이전 해시의 진도·완독과 대기 중 쓰기를 유지한다. 단위 191건, 격리 DB 저장소 4건, 실제 브라우저 28건, 빌드·타입·lint·경계가 통과했다. 데스크톱과 모바일에서 타이핑 중 빛 번짐과 즉시 표시를 확인했다.

세션의 홈 소개 제거 `bf8c292`, 읽기 상태 숨김과 제목 변경 `aee69fa`, 텍스트 효과 변경 `86e2b39`를 `codex/firstscene-session-integration`에 모았다. 통합 코드에서 빌드와 홈·리더·진도·완독 Chromium 검사 22건이 통과했다. 원격 main 병합과 운영 배포는 수행하지 않았다.

## 공용 텍스트 효과 7종과 배치안 — 2026-12-02

제품 커밋 `711cbc0`에서 기존 두 효과와 신규 다섯 효과를 공용 계획·재생 유틸로 묶었다. UI Lab에서 같은 유틸로 개별 효과를 재생한다. 작품별 8곳의 후보는 [텍스트 효과 배치안](docs/story-text-effects-plan.md)에 기록했으며, 두 작품에 임시로 대입해 모든 태그가 컴파일되고 문단 텍스트와 ID가 동일한 것을 확인했다. 실제 원고와 생성물은 바뀌지 않았다.

운영 빌드, Storybook 빌드, lint·타입·패키지 경계, 단위 검사 192건, Chromium·WebKit 리더 검사 각 10건, 외부 패키지 소비가 통과했다. Chromium에서는 북마크와 읽기 이탈까지 포함한 관련 검사 15건이 통과했다. 별도 macOS WebKit의 북마크 Tab 포커스 검사 두 건은 변경 전 `bc7979a`와 후보에서 동일하게 실패했다. Chromium 1440×900과 WebKit 390×844의 미리보기에서 일곱 모션·문단 높이·본문 복원과 콘솔 오류 부재를 확인했다. 실제 독자에게 집중도 변화는 평가하지 않았다.

## 두 오리지널에 효과 7종 적용 — 2026-12-02

통합 브랜치의 제품 커밋 `2ed2029`에서 [배치안](docs/story-text-effects-plan.md)을 두 실제 원고 및 생성물에 반영했다. 작품마다 8문단에서 일곱 효과가 모두 등장한다. 효과와 해시 외 모든 원문, ID, 순서 및 메타데이터가 같으며 각 작품의 두 이전 해시를 재현해 기록 호환성을 확인했다.

프로덕션 빌드·Storybook·lint·패키지 경계, 단위 검사 193건, 격리 PostgreSQL 26건, Chromium·WebKit 리더와 완독 검사 26건이 통과했다. 실제 읽기 화면에서 두 브라우저 모두 16문단의 지정 효과와 원문 복귀를 확인했다. 1440×900 우체국의 ‘아침처럼’ 강조와 390×844 수심 없는 역의 마지막 단어 파문을 브라우저에서 캡처해 검수했다.

## 오리지널 삽화 연출 통합 — 2026-12-02

기존 P12-T01·T02에 이어 삽화 연출을 P12-T03으로 기록했다. 우체국 2장의 삽화 연출은 첫 주름을 펴는 원래 문단에 연결했다. 코드 `0f93988`의 단위 검사 193건, Chromium과 WebKit 각 23건이 통과했다. [통합 검증](evidence/qa/illustration-effects/integration.json)

## 원고별 스크롤 배경 — 2026-12-02

제품 커밋 `30273d2`에서 공용 리더의 배경 모듈이 기존 스크롤 프레임과 읽기 위치를 사용하고, 웹 앱이 작품별 모티프와 장면별 강도를 지정한다. 시드 한 개가 읽는 동안 유지되며, 스크롤 정지와 역방향에서도 기하가 같은 위치에 대응한다. 모바일에서는 여백 방향으로 흐려지게 마스킹했고, 일반 읽기와 움직임 줄이기에서는 배경 레이어를 제거한다.

프로덕션 빌드, Storybook, 타입, lint, 패키지 경계 및 단위 193건이 통과했다. Chromium 26건과 WebKit 26건을 실제 격리 PostgreSQL에서 확인했다. 기존 WebKit 텍스트 효과 검사 두 건은 첫 병렬 실행에서 짧게 표시되는 요소를 놓쳤고, 같은 검사 전체가 단일 워커에서 통과했다. [검증 기록](evidence/qa/reader-background-effects/index.json)

## 화면 크기별 오리지널 연출 — 2026-12-02

`cafe132`에서 모바일 삽화와 제목이 함께 보일 때 순·역방향 슬라이드를 재생하고, 목차가 그림과 제목을 함께 남기도록 조정했다. 「수심 없는 역」 4장의 파문이 활성 문단이 바뀔 때 빠지는 문제를 두 브라우저에서 재현했다. 보이는 삽화의 수명 주기를 활성 문단에서 분리했다. 모바일 무드 색은 본문 바깥에 표시한다. 최종 빌드의 브라우저 검사 30건과 앞선 확장 회귀 76건이 통과했다. [검증 기록](evidence/qa/reader-effect-parity.json)

PR #51의 첫 원격 CI에서 Chromium과 Linux WebKit에 같은 삭제 회귀 검사 한 건이 실패했다. 기존 통합 범위에서 제거한 저장 안내 대신 실제 서버의 문단 ID와 빈 저장 대기열을 양쪽 세션에서 확인하도록 바꿨다. 기존 삭제 결과 및 오래된 탭의 캐시 복구 방지 검사를 유지했다. 격리 PostgreSQL로 수정한 파일의 Chromium 세 건과 WebKit 세 건을 통과했다. [첫 PR 검사](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46860667528)

PR #51의 두 번째 원격 실행은 개발 검사 19개를 모두 통과했다. 컨테이너 스모크에 남아 있던 지역 저장 안내 문구 단언을 브라우저 캐시의 실제 문단 ID 확인으로 바꿨다. 서버 전송 전 미인증 상태, 이탈 저장, 두 브라우저 격리와 프로세스 재시작 검증을 같은 시나리오에서 유지했다. 현재 소스로 빌드한 Docker 이미지와 격리 PostgreSQL에서 스모크 13개가 통과했다. [두 번째 PR 검사](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46863212418)

## 읽기 도구와 사이트 메뉴 아이콘 — 2026-12-03

`75dc042`에서 오리지널·고전 리더의 홈, 탐색, 내 서재 링크와 읽기 설정을 아이콘으로 제공했다. 사이트 메뉴도 같은 아이콘을 사용한다. 오리지널의 읽기 위치 전송을 Next 경로 이동 전에 시작한다. 320px·390px·1440px 화면과 44px 터치 영역을 확인했다. 단위 193건, 실제 PostgreSQL을 쓰는 Chromium 및 WebKit 리더·사이트·접근성 66건, Chromium 이탈 저장·복원 5건, 빌드와 Storybook이 통과했다.

첫 원격 검사 `46930369484`에서 기능 Chromium 131건·WebKit 125건과 단위·DB·API·접근성 검사가 통과했다. 시각 검사 도우미는 예전 버튼 세 개를 기대해 실패했으며 성능 단계도 실패했다. 도우미를 현재 링크와 버튼 다섯 개의 터치 영역을 검증하도록 갱신하고, 공용 링크가 표시되자마자 목적지를 프리페치하지 않도록 했다. 같은 예산으로 로컬 Lighthouse 9회, 성능 브라우저 4건, 시각 브라우저 16건, 경로·이탈 회귀 9건을 통과했다. [첫 검사 기록](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46930369484)

## 빠른 스크롤의 효과 도달 판정 — 2026-12-03

공개 main `2b2be66`에서 새 브랜치를 만들고 앞선 재생 지속과 효과 전 자리 예약을 `86a55a7`로 가져왔다. 문단이 뷰포트 76%에서 17%로 즉시 움직여 여전히 보이는 구간에 있지만 다음 문단이 활성이 된 경우, 이전 코드에서는 두 브라우저 모두 효과가 재생되지 않았다. `c2d021f`에서 읽기 프레임의 문단 위치를 사용해 이 경우를 포착한다. 완전히 화면 밖인 문단은 재생을 소비하지 않고, 시작한 효과는 스크롤과 독립적으로 끝난다. 효과를 줄이거나 플레이어 로드가 실패하면 원문을 표시한다.

프로덕션·Storybook 빌드, lint·패키지 경계, 단위 검사 193건과 Chromium·WebKit 관련 검사 64건이 통과했다. 1440×900과 390×844 검수에서 효과 전후 문단 높이가 같고 빠른 도달 후 같은 자리에서 재생되는 것을 확인했다. 이전 역스크롤 검사의 중간 목적지는 새 판정으로 앞 효과가 보이는 문단에 걸려 있었으므로, 그 검사에서 의도한 아직 효과가 없는 첫 문단으로 맞춘 뒤 전체를 재실행했다.

## 텍스트 효과 재생 지속과 도달 전 숨김 — 2026-12-02

공개 main `ed46613`에서 새 브랜치를 만들었다. 변경 전 Chromium에서 재생 도중 앞 문단으로 옮기면 효과 DOM이 즉시 제거되는 것을 재현했다. 제품 커밋 `d4c71a7`은 활성 문단을 재생 시작에만 사용하고, 시작한 효과는 자체 시간에 끝나도록 분리한다. 연출을 준비한 뒤 효과가 있는 문단은 도달하기 전까지 시각적으로 숨기며 문단 높이와 보조 기술의 원문 접근은 유지한다. 효과를 줄이거나 모듈 로드가 실패하면 읽기용 원문이 보인다.

운영 빌드, Storybook, lint, 패키지 경계, 단위 검사 193건을 확인했다. 격리 DB를 연결한 Chromium·WebKit 리더와 설정 검사 46건이 통과했다. 1440×900 Chromium과 390×844 WebKit에서 문단이 뷰포트에 있어도 도달 전에는 보이지 않고, 역스크롤 후 같은 재생으로 이어지는 장면을 검수했다.

## 스크롤 배경 가시성 조정 — 2026-12-02

`924d87c`에서 두 원고의 배경 장식에 표시 불투명도 1.3배를 적용했다. 1440×900 Chromium과 390×844 WebKit에서 같은 스크롤 위치의 전후 화면을 비교했다. 수심 없는 역 4장의 최고값은 0.370→0.481, 우체국 2장은 0.340→0.442였다. 각 비교의 읽기 면 색과 도형 변형값은 일치한다. 운영 빌드 및 두 브라우저의 배경·설정 검사 6건이 통과했다.

## 글자 효과 시작 위치 60% — 2026-12-03

공개 main `960641e`를 기준으로 `e8f939b`에서 글자 효과 트리거를 화면 상단 기준 60%로 분리했다. 읽기 위치와 장면·배경은 기존 42% 값을 쓴다. 1440×900 Chromium과 390×844 WebKit에서 문단 상단 62%의 빈자리와 58%의 실제 재생을 확인했다. 효과가 더 일찍 걸리는 문단은 재생 중 복제 텍스트가 아닌 원고 값을 기준으로 검사했고, 이전 효과의 종료 여부를 문단별로 확인했다. 운영·Storybook 빌드와 관련 브라우저 54건, lint·경계 및 원장 검사가 통과했다.

## 이미 읽은 글자의 역스크롤 재생 — 2026-12-03

main `04e0e4f`에서 분기해 `33856ff`로 오리지널 리더의 효과 문단을 위로 다시 만나면 보이는 원문 위에 연출을 재생하도록 했다. 같은 역방향 통과에서는 한 번 재생하고 이미 진행 중인 타임라인은 끝까지 이어진다. 처음 도달할 때의 빈자리와 읽기 효과 줄이기 동작을 확인했다. 링크 이동에 따른 위치 복원은 역스크롤 재생으로 처리하지 않는다.

동작·설정·랜딩·삽화 Chromium과 WebKit 70건이 통과했다. 마지막 린트 정리 뒤 운영·Storybook 빌드와 역스크롤·재생 지속 검사 4건을 다시 통과했다. 1440×900과 390×844에서 원문이 표시된 채 글자 강조가 지나가는 실제 브라우저 화면을 검수했다. 단위 검사 193건과 lint·패키지 경계도 확인했다.

## 우측 메뉴 아이콘 간격 — 2026-12-04

제품 커밋 `e03180b`에서 사이트와 리더의 탐색·내 서재·설정 아이콘 중심 간격을 44px로 통일했다. 320px·390px·1440px에서 세 아이콘의 44px 터치 영역과 설정창 초점 복귀를 확인했다. 빌드·Storybook 및 Chromium·WebKit 모바일 탐색 검사 20건이 통과했다.

## 저장 위치 선택과 모달 버튼 정렬 — 2026-12-04

`15a3699`에서 오리지널 재진입 때 확인하면 저장 문단 내 위치를 복원하고 취소하면 맨 위에서 시작하도록 했다. 링크의 문장 목적지는 유지했다. 공통 모달 버튼은 내용 하단 오른쪽 정렬로 바꿨다. 데스크톱과 모바일에서 선택 전 첫 장면, 취소 뒤 위치 0, 키보드 확인 뒤 문단 비율 0.35, 한 개와 두 개의 버튼 정렬을 검수했다. 재개와 실DB sync는 격리 DB에서 Chromium과 WebKit 각 12건, Chromium 이탈·피드백·삽화 14건을 통과했다. 한 DB에 합친 실행의 sync 실패는 분리 실행에서 통과했고, 병렬 실행 중 공유 산출물 충돌로 실패했던 시나리오도 별도 실행에서 확인했다. PR #56에 아이콘 간격과 함께 반영한다.

PR #56의 통합 검사에서 18개 원격 단계가 통과했고 원격 성능 단계가 실패했다. 같은 후보의 Chromium·Linux WebKit 성능 재검사는 모두 통과했다. 별도 컨테이너 검사가 복원 좌표의 픽셀 반올림을 진도 변경으로 처리하는 경우를 잡아, 복원 후 처음 측정한 위치를 시작 기준으로 사용하도록 보완했다. 보완 후 컨테이너 13건이 통과했다.

## 2026-12-04T09:33:30.150Z — P13-T01
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-12-04T09:38:00.281Z — P13-T01
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-12-04T09:38:00.384Z — P13-T01
- VERIFYING → DONE. Code commit: c2f23981302c79925d24e533b9275d4731475700. Evidence: evidence/qa/interactive-redesign/opening.json, evidence/qa/interactive-redesign/opening-320.png, evidence/qa/interactive-redesign/opening-390.png.

## 2026-12-04T09:38:00.518Z — P13-T02
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-12-04T09:44:26.246Z — P13-T02
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-12-04T09:44:26.379Z — P13-T02
- VERIFYING → DONE. Code commit: 7b8fa1fb616abc61bc17a4dd0d99a47ea11d8d87. Evidence: evidence/qa/interactive-redesign/bookshelves.json.

## 2026-12-04T09:44:26.527Z — P13-T03
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-12-04T09:49:40.915Z — P13-T03
- IN_PROGRESS → VERIFYING. Evidence: in progress.

## 2026-12-04T09:49:41.020Z — P13-T03
- VERIFYING → DONE. Code commit: 2c70bfd0d7c2c6c3795c26770407764d1995639d. Evidence: evidence/qa/interactive-redesign/reader.json.

## 2026-12-04T09:49:41.140Z — P13-T04
- PENDING → IN_PROGRESS. Evidence: in progress.

## 2026-12-04T10:04:56.169Z — P13-T04
- IN_PROGRESS → FAILED_REPAIR. Evidence: in progress.

## 2026-12-04T10:09:59.944Z — P13-T04
- FAILED_REPAIR → VERIFYING. Evidence: in progress.

## 2026-12-04T10:15:42.468Z — P13-T04
- VERIFYING → DONE. Code commit: a82b34126370a07403c4dd4dd7bd54152960d9c6. Evidence: evidence/qa/interactive-redesign/index.json, evidence/qa/interactive-redesign/visual-review.md.

## 2026-12-04T10:31:33.062Z — P13-T01
- DONE → FAILED_REPAIR. Code commit: c2f23981302c79925d24e533b9275d4731475700. Evidence: in progress.

## 2026-12-04T10:31:33.105Z — P13-T01
- FAILED_REPAIR → VERIFYING. Code commit: c2f23981302c79925d24e533b9275d4731475700. Evidence: in progress.

## 2026-12-04T10:31:33.222Z — P13-T01
- VERIFYING → DONE. Code commit: 0f8ca223f777b0faf620d2d5af4831499ba80baa. Evidence: evidence/qa/interactive-redesign/opening.json, evidence/qa/interactive-redesign/paper/index.json, evidence/qa/interactive-redesign/paper/arrival.png, evidence/qa/interactive-redesign/paper/cut.png, evidence/qa/interactive-redesign/paper/station.png, evidence/qa/interactive-redesign/paper/mobile-arrival.png.

## 2026-12-04T10:39:33.882Z — P13-T01
- DONE → FAILED_REPAIR. Code commit: 0f8ca223f777b0faf620d2d5af4831499ba80baa. Evidence: in progress.

## 2026-12-04T10:39:33.927Z — P13-T01
- FAILED_REPAIR → VERIFYING. Code commit: 0f8ca223f777b0faf620d2d5af4831499ba80baa. Evidence: in progress.

## 2026-12-04T10:39:34.032Z — P13-T01
- VERIFYING → DONE. Code commit: 856f84dee17ee6e4dc4f22f67595d48cad79c3ec. Evidence: evidence/qa/interactive-redesign/brand/index.json, evidence/qa/interactive-redesign/brand/home-1440.png, evidence/qa/interactive-redesign/brand/home-390.png, evidence/qa/interactive-redesign/paper/index.json.

## 2026-12-04T10:41:58.299Z — P13-T05
- PENDING → IN_PROGRESS.

## 2026-12-04T10:43:49.409Z — P13-T05
- IN_PROGRESS → FAILED_REPAIR. 기본값 없는 선택 props 전달이 exactOptionalPropertyTypes 검사에서 실패해 SiteShell에서 기본값을 정했다.

## 2026-12-04T10:46:35.336Z — P13-T05
- FAILED_REPAIR → VERIFYING. 빌드와 패키지 경계를 통과했다. 브라우저 가상 시계에서 첫 모션을 관측하기 전에 프레임을 진행하도록 검사 절차를 수정했다.

## 2026-12-04T10:47:47.682Z — P13-T01
- DONE → FAILED_REPAIR. Code commit: 856f84dee17ee6e4dc4f22f67595d48cad79c3ec. Evidence: in progress.

## 2026-12-04T10:47:47.726Z — P13-T01
- FAILED_REPAIR → VERIFYING. Code commit: 856f84dee17ee6e4dc4f22f67595d48cad79c3ec. Evidence: in progress.

## 2026-12-04T10:47:47.819Z — P13-T01
- VERIFYING → DONE. Code commit: 8ac2b61be6b88d511948952864b30db09b6519a1. Evidence: evidence/qa/interactive-redesign/restored/index.json, evidence/qa/interactive-redesign/restored/01-post-office.png, evidence/qa/interactive-redesign/restored/02-station.png, evidence/qa/interactive-redesign/restored/mobile.png.

사용자 요청으로 P13-T05의 미완료 워드마크 모션을 취소하고 기존 우체국·역 오프닝을 복원했다. 3D 책장 코드는 유지했다.

## 2026-12-04T10:49:56.115Z — P13-T05
- 사용자 확인으로 복원된 우체국·역 오프닝 위의 상단 로고에만 모션을 적용한다. 브라우저에서 복원된 홈과 모션을 함께 검증한다.

## 2026-12-04T10:50:54.421Z — P13-T05
- VERIFYING → DONE. 코드 커밋 2ac39f2e2177f1b4e35a572a2fde4470836f5959. Chromium과 WebKit 각 18건, 1440px·390px·320px 화면, 60초·120초 반복과 동작 줄이기 전환을 확인했다. [검증 기록](evidence/qa/interactive-redesign/wordmark.json)

## 2026-12-04T10:54:59.875Z — P13-T02
- DONE → IN_PROGRESS. Code commit: 7b8fa1fb616abc61bc17a4dd0d99a47ea11d8d87. Evidence: in progress.

## 2026-12-04T10:54:59.923Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: 7b8fa1fb616abc61bc17a4dd0d99a47ea11d8d87. Evidence: in progress.

## 2026-12-04T10:54:59.997Z — P13-T02
- VERIFYING → DONE. Code commit: 5127500e91a280a1eb83791add8d63648bc1f256. Evidence: evidence/qa/interactive-redesign/bookshelves.json, evidence/qa/interactive-redesign/shelf-motion/index.json, evidence/qa/interactive-redesign/shelf-motion/coverage.json, evidence/qa/interactive-redesign/shelf-motion/entry-1440.png, evidence/qa/interactive-redesign/shelf-motion/classics-1440.png, evidence/qa/interactive-redesign/shelf-motion/upcoming-390.png.

## 2026-12-04T10:56:40.119Z — P13-T05
- 로고 반복 간격을 검수용 5초로 임시 설정했다. Chromium·WebKit 각 2건과 로컬 미리보기의 실제 5초 간격을 확인했다. 코드 fb603def1c8f3cfea70d147a7d6da25aeff39413. [검증 기록](evidence/qa/interactive-redesign/wordmark-5s.json)

## 2026-12-04T11:02:13.483Z — P13-T05
- 반복 모션에 복귀 거리 80%에서 이어지는 글자 순서를 적용했다. 생산 빌드, Chromium·WebKit 각 2건과 390px에서 11개 글자의 시작 순서를 확인했다. 코드 3490be11f35c0cc8fde47894285bc02a3b24c480. [검증 기록](evidence/qa/interactive-redesign/wordmark-sequence.json)

## 2026-12-04T11:06:38.330Z — P13-T05
- 다음 글자의 시작 기준을 복귀 거리 60%로 조정했다. 공유 작업공간의 책장 수정과 분리해 생산 빌드, Chromium·WebKit 각 2건, 390px 미리보기에서 실제 타이밍을 확인했다. 코드 b61f2ea4e0daded12ba5127a75757dd3f4c8c469. [검증 기록](evidence/qa/interactive-redesign/wordmark-return-60.json)

## 2026-12-04T11:09:58.819Z — P13-T05
- 상단 로고 반복 간격을 30초로 설정했다. Chromium과 WebKit 각 2건에서 30초·60초의 시작 시점과 글자 복귀 거리 60% 기준을 확인했다. 코드 476853b296c867222d4bb2723a6e01742e92a4ab. [검증 기록](evidence/qa/interactive-redesign/wordmark-30s.json)

## 2026-12-04T11:24:05.869Z — P13-T02
- DONE → IN_PROGRESS. Code commit: 5127500e91a280a1eb83791add8d63648bc1f256. Evidence: in progress.

## 2026-12-04T11:24:05.923Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: 5127500e91a280a1eb83791add8d63648bc1f256. Evidence: in progress.

## 2026-12-04T11:24:06.020Z — P13-T02
- VERIFYING → DONE. Code commit: bd56087b000a0862f4f0f2900e4ea56e4e725806. Evidence: evidence/qa/interactive-redesign/shelf-selection/index.json, evidence/qa/interactive-redesign/shelf-materials/index.json, evidence/qa/interactive-redesign/shelf-spine/index.json, evidence/qa/interactive-redesign/shelf-spine/classics-1440.png, evidence/qa/interactive-redesign/shelf-spine/classics-390.png, evidence/qa/interactive-redesign/shelf-spine/text-layout.json.

## 2026-12-04T11:30:35.913Z — P13-T02
- DONE → IN_PROGRESS. Code commit: bd56087b000a0862f4f0f2900e4ea56e4e725806. Evidence: in progress.

## 2026-12-04T11:30:35.961Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: bd56087b000a0862f4f0f2900e4ea56e4e725806. Evidence: in progress.

## 2026-12-04T11:30:36.048Z — P13-T02
- VERIFYING → DONE. Code commit: bf92cae2fc7480cf49a313a9ab0ccc2c4e2b796c. Evidence: evidence/qa/interactive-redesign/shelf-contact/index.json, evidence/qa/interactive-redesign/shelf-contact/visual-checks.json, evidence/qa/interactive-redesign/shelf-contact/shelf-1440.png, evidence/qa/interactive-redesign/shelf-contact/shelf-390.png, evidence/qa/interactive-redesign/shelf-spine/index.json.

## 2026-12-04T11:45:04.899Z — P13-T02
- DONE → IN_PROGRESS. Code commit: bf92cae2fc7480cf49a313a9ab0ccc2c4e2b796c. Evidence: in progress.

## 2026-12-04T11:45:04.948Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: bf92cae2fc7480cf49a313a9ab0ccc2c4e2b796c. Evidence: in progress.

## 2026-12-04T11:45:05.034Z — P13-T02
- VERIFYING → DONE. Code commit: 4100d49f6e059e75700d1c68487c418af1b83915. Evidence: evidence/qa/interactive-redesign/shelf-static/index.json, evidence/qa/interactive-redesign/shelf-static/dimensions.json, evidence/qa/interactive-redesign/shelf-static/rest.png, evidence/qa/interactive-redesign/shelf-static/hover.png, evidence/qa/interactive-redesign/shelf-contact/index.json.

## 2026-12-04T11:48:15.683Z — P13-T02
- DONE → IN_PROGRESS. Code commit: 4100d49f6e059e75700d1c68487c418af1b83915. Evidence: in progress.

## 2026-12-04T11:48:15.734Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: 4100d49f6e059e75700d1c68487c418af1b83915. Evidence: in progress.

## 2026-12-04T11:48:26.485Z — P13-T02
- VERIFYING → DONE. Code commit: 0834c2a44716226518769bdaca34977b317d8fc9. Evidence: evidence/qa/interactive-redesign/shelf-hover-scale/index.json, evidence/qa/interactive-redesign/shelf-hover-scale/dimension-check.json, evidence/qa/interactive-redesign/shelf-hover-scale/hover.png, evidence/qa/interactive-redesign/shelf-static/index.json.

## 2026-12-04T12:03:30.444Z — P13-T02
- DONE → IN_PROGRESS. Code commit: 0834c2a44716226518769bdaca34977b317d8fc9. Evidence: in progress.

## 2026-12-04T12:03:48.638Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: 0834c2a44716226518769bdaca34977b317d8fc9. Evidence: in progress.

## 2026-12-04T12:03:59.105Z — P13-T02
- VERIFYING → DONE. Code commit: 5958d7cc0c17c54bb56c80f788908596d89b3386. Evidence: evidence/qa/interactive-redesign/shelf-vertical-fit/index.json, evidence/qa/interactive-redesign/shelf-vertical-fit/desktop-hover.png, evidence/qa/interactive-redesign/shelf-vertical-fit/mobile-touch.png.

## 2026-12-04T12:36:45.691Z — P13-T02
- DONE → IN_PROGRESS. Code commit: 5958d7cc0c17c54bb56c80f788908596d89b3386. Evidence: in progress.

## 2026-12-04T12:39:46.309Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: 5958d7cc0c17c54bb56c80f788908596d89b3386. Evidence: in progress.

## 2026-12-04T12:40:01.113Z — P13-T02
- VERIFYING → DONE. Code commit: 0c55afd1721e9e150d4565784dfae4079b8a6fd0. Evidence: evidence/qa/interactive-redesign/shelf-back-navigation/index.json, evidence/qa/interactive-redesign/shelf-vertical-fit/index.json.

## 2026-12-04T14:25:01.596Z — P13-T02
- DONE → IN_PROGRESS. Code commit: 0c55afd1721e9e150d4565784dfae4079b8a6fd0. Evidence: in progress.

## 2026-12-04T14:26:01.716Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: 0c55afd1721e9e150d4565784dfae4079b8a6fd0. Evidence: in progress.

## 2026-12-04T14:26:15.434Z — P13-T02
- VERIFYING → DONE. Code commit: 315ceafbb6c7317b2f7ebc191de0b5ffc03ec15e. Evidence: evidence/qa/interactive-redesign/shelf-book-opening/index.json, evidence/qa/interactive-redesign/shelf-back-navigation/index.json, evidence/qa/interactive-redesign/shelf-vertical-fit/index.json.

## 2026-12-04T14:38:01.587Z — P13-T02
- DONE → IN_PROGRESS. Code commit: 315ceafbb6c7317b2f7ebc191de0b5ffc03ec15e. Evidence: in progress.

## 2026-12-04T14:39:00.130Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: 315ceafbb6c7317b2f7ebc191de0b5ffc03ec15e. Evidence: in progress.

## 2026-12-04T14:39:14.253Z — P13-T02
- VERIFYING → DONE. Code commit: 11a5761fb5b7a6f461f964d0efab1322f1f91077. Evidence: evidence/qa/interactive-redesign/shelf-paper-riffle/index.json, evidence/qa/interactive-redesign/shelf-book-opening/index.json, evidence/qa/interactive-redesign/shelf-back-navigation/index.json, evidence/qa/interactive-redesign/shelf-vertical-fit/index.json.

## 2026-12-04T15:27:19.256Z — P12-T12
- DONE → IN_PROGRESS. Code commit: e03180ba65bfb5b9ea06dccfdec2d287fee3eb21. Evidence: in progress.

## 2026-12-04T15:28:19.100Z — P12-T12
- IN_PROGRESS → VERIFYING. Code commit: e03180ba65bfb5b9ea06dccfdec2d287fee3eb21. Evidence: in progress.

## 2026-12-04T15:28:19.342Z — P12-T12
- VERIFYING → DONE. Code commit: 2e64525469374e74812f7afcc7b9392020cb4fb9. Evidence: WORK_LOG.md, tests/e2e/mobile-journey.spec.ts.
- Desktop used 24px between the 20px icon boxes, and mobile previously used the same 44px link layout. The browser measured 24px at 1280px and 12px at 320px and 390px after the CSS change. All three link targets remained 44×44px at every measured width. The 320px header link opened Discover, the production build succeeded, and 20 Chromium and WebKit mobile-journey tests passed.

## 2026-12-04T15:30:16.194Z — P13-T02
- DONE → IN_PROGRESS. Code commit: 11a5761fb5b7a6f461f964d0efab1322f1f91077. Evidence: in progress.

## 2026-12-04T15:31:51.748Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: 11a5761fb5b7a6f461f964d0efab1322f1f91077. Evidence: in progress.

## 2026-12-04T15:31:51.851Z — P13-T02
- VERIFYING → DONE. Code commit: cab0abbfe2f8fb7783761c5cf07a767ed7a186e7. Evidence: WORK_LOG.md, tests/e2e/home-bookshelf.spec.ts, evidence/qa/interactive-redesign/shelf-paper-riffle/index.json, evidence/qa/interactive-redesign/shelf-back-navigation/index.json, evidence/qa/interactive-redesign/shelf-vertical-fit/index.json.
- The last turning sheet starts the ivory fade. The layer clears over 180ms after the destination renders. Chromium and WebKit passed all 24 bookshelf and home regression checks, including desktop and 390px touch transition order, back navigation, and reduced motion. The local in-app browser showed the ivory layer and the Camellias introduction. Production build passed.

## 2026-12-04T16:05:20.244Z — P13-T02
- DONE → IN_PROGRESS. Code commit: cab0abbfe2f8fb7783761c5cf07a767ed7a186e7. Evidence: in progress.

## 2026-12-04T16:08:13.215Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: cab0abbfe2f8fb7783761c5cf07a767ed7a186e7. Evidence: in progress.

## 2026-12-04T16:08:13.371Z — P13-T02
- VERIFYING → DONE. Code commit: 0d193b7d23930d770e912c416661ac079f6ea87d. Evidence: evidence/qa/interactive-redesign/shelf-centered-opening/index.json, evidence/qa/interactive-redesign/shelf-paper-riffle/index.json, evidence/qa/interactive-redesign/shelf-back-navigation/index.json.

## 2026-12-04T16:23:56.691Z — P13-T02
- DONE → IN_PROGRESS. Code commit: 0d193b7d23930d770e912c416661ac079f6ea87d. Evidence: in progress.

## 2026-12-04T16:25:25.988Z — P13-T02
- IN_PROGRESS → VERIFYING. Code commit: 0d193b7d23930d770e912c416661ac079f6ea87d. Evidence: in progress.

## 2026-12-04T16:25:26.088Z — P13-T02
- VERIFYING → DONE. Code commit: 4a40e0adde8779d09059ff2685850ea803174eff. Evidence: WORK_LOG.md, tests/e2e/home-bookshelf.spec.ts, evidence/qa/interactive-redesign/shelf-centered-opening/index.json.
- Each bookshelf shows two rows of four at 1440px and one row of four at 390px. Desktop fills both rows from existing cover assets. Mobile legacy fragment links can display the row containing their target in place of the default row. Production build and 24 Chromium/WebKit regression checks passed.

## 2026-12-04T16:42:39.514Z — P12-T04
- DONE → IN_PROGRESS. Code commit: 30273d2de48f6b782c62266b9f74062ef59f8758. Evidence: in progress.

## 2026-12-04T16:43:01.520Z — P12-T04
- IN_PROGRESS → VERIFYING. Code commit: 30273d2de48f6b782c62266b9f74062ef59f8758. Evidence: in progress.

## 2026-12-04T16:43:01.645Z — P12-T04
- VERIFYING → DONE. Code commit: 64e9f483bfb0662a5bd354001bc4a0390b23e5be. Evidence: WORK_LOG.md, tests/e2e/reader-background-effects.spec.ts, evidence/qa/reader-background-effects/index.json.
- The opening Post Office scene uses a soft local glow on the existing window and sill, driven by the second passage and removed after exiting the cue. Compared desktop and 390px rendering. Chromium and WebKit passed all 10 background-effect checks, including reverse scrolling and the motion settings.

## 2026-12-04T16:46:00.263Z — P12-T04
- DONE → IN_PROGRESS. Code commit: 64e9f483bfb0662a5bd354001bc4a0390b23e5be. Evidence: in progress.

## 2026-12-04T16:46:34.075Z — P12-T04
- IN_PROGRESS → VERIFYING. Code commit: 64e9f483bfb0662a5bd354001bc4a0390b23e5be. Evidence: in progress.

## 2026-12-04T16:46:34.178Z — P12-T04
- VERIFYING → DONE. Code commit: 501556faf72d816a758fc1ff376a1cd78c00e346. Evidence: WORK_LOG.md, tests/e2e/reader-background-effects.spec.ts, evidence/qa/reader-background-effects/index.json.
- Replaced the Post Office's polygon backdrop with soft radial light. Verified the second passage of scene 2 at desktop and mobile widths and passed all 10 Chromium/WebKit reader-background checks.

## 2026-12-04T17:22:50.941Z — P12-T04
- DONE → IN_PROGRESS. Code commit: 501556faf72d816a758fc1ff376a1cd78c00e346. Evidence: in progress.

## 2026-12-04T17:23:30.421Z — P12-T04
- IN_PROGRESS → VERIFYING. Code commit: 501556faf72d816a758fc1ff376a1cd78c00e346. Evidence: in progress.

## 2026-12-04T17:23:30.534Z — P12-T04
- VERIFYING → DONE. Code commit: 4868a9987aed7aaa01a26a9d5aaac242a157ced2. Evidence: WORK_LOG.md, tests/e2e/reader-background-effects.spec.ts, evidence/qa/reader-background-effects/index.json.
- The shared reader backdrop pulse plays for 250ms when the Tide Station echo text effect starts. Chromium and WebKit confirmed that the same animation finishes after scrolling into the next scene and is unavailable under reduced motion. All 12 reader background browser checks passed.

## 2026-12-04T17:26:59.929Z — P12-T04
- DONE → IN_PROGRESS. Code commit: 4868a9987aed7aaa01a26a9d5aaac242a157ced2. Evidence: in progress.

## 2026-12-04T17:27:28.994Z — P12-T04
- IN_PROGRESS → VERIFYING. Code commit: 4868a9987aed7aaa01a26a9d5aaac242a157ced2. Evidence: in progress.

## 2026-12-04T17:27:29.099Z — P12-T04
- VERIFYING → DONE. Code commit: 54cfb2106ba8425e23111554e1598f9ae9035e26. Evidence: WORK_LOG.md, tests/e2e/reader-background-effects.spec.ts, evidence/qa/reader-background-effects/index.json.
- The echo text cue now animates only the existing contour background beneath the reader content. Its 280ms transform has no opacity keyframes and reaches a 6px offset. All 12 Chromium/WebKit reader-background checks passed, including uninterrupted playback after scrolling.

## 2026-12-04T17:31:55.430Z — P12-T04
- DONE → IN_PROGRESS. Code commit: 54cfb2106ba8425e23111554e1598f9ae9035e26. Evidence: in progress.

## 2026-12-04T17:32:34.963Z — P12-T04
- IN_PROGRESS → VERIFYING. Code commit: 54cfb2106ba8425e23111554e1598f9ae9035e26. Evidence: in progress.

## 2026-12-04T17:32:35.075Z — P12-T04
- VERIFYING → DONE. Code commit: 34e017bdefec3069dea12479abce02fcc5daf098. Evidence: WORK_LOG.md, tests/e2e/reader-background-effects.spec.ts, evidence/qa/reader-background-effects/index.json.
- Increased the desktop backdrop shake to 11px and 340ms with no opacity keyframes. At 1440px both Chromium and WebKit rendered the background moving in both directions and finishing after entering the echo from the prior passage. The deep link straight to the echo uses the existing restored-text behavior. All 12 background checks passed.

## 2026-12-04T17:37:54.495Z — P12-T04
- DONE → IN_PROGRESS. Code commit: 34e017bdefec3069dea12479abce02fcc5daf098. Evidence: in progress.

## 2026-12-04T17:38:36.915Z — P12-T04
- IN_PROGRESS → VERIFYING. Code commit: 34e017bdefec3069dea12479abce02fcc5daf098. Evidence: in progress.

## 2026-12-04T17:38:37.029Z — P12-T04
- VERIFYING → DONE. Code commit: 57b5f221475f2c43e9d20685b92392e944c0cb5d. Evidence: WORK_LOG.md, tests/e2e/reader-background-effects.spec.ts, evidence/qa/reader-background-effects/index.json.
- Both original readers now start a backdrop translation for every text effect. Desktop displacement is capped at 6.6px for 680ms and mobile at 3.6px for 560ms. Position-only keyframes continue after scrolling and are disabled by reduced motion. All 14 Chromium/WebKit reader-background checks passed.
