# FirstScene 아키텍처 리팩토링 작업 기록

승인 계획 FS-RF-001 v1.0, 기준 공개 main `7525576`. 외부 전송은 작업 브랜치와 PR에 한합니다.

## RF-00 — 기준선과 구조 재조사 / 2026-11-29T16:30:27+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `7525576f64b4`입니다.
- 수락 기준은 RF00-A, RF00-B, RF00-C, RF00-D, RF00-E입니다. 공개 main과 CI, 현행 코드, 격리 기준선, RF 원장 확인부터 진행합니다.

## RF-00 — 기준선과 구조 재조사 / 2026-11-29T16:31:56+09:00

- 상태는 DONE입니다. 시작 기준 `7525576f64b4`, 코드 `7525576f64b4`입니다.
- **판단** 기준 공개 소스 현재 구조와 기존 이력을 대조했습니다. 구현 전에 정적 기준과 단위 170건을 통과했습니다.
- **격리 기준선** 변경 없는 별도 checkout에서 production build, 격리 DB·API 및 Chromium이 통과했습니다. 진행 중 Linux WebKit과 성능·시각 결과는 후속 증거로 연결합니다.
- **Git 상태** 공개 main의 기존 Actions는 성공이고 Vercel 연결을 확인했습니다. 사용자가 승인한 브랜치·PR 범위에서 진행합니다.
- **수행 범위** 사용자가 실행계획을 승인했고 Codex가 소스 조사와 기준 검증을 실행했습니다.
- **변경 경로** `docs/refactoring/ARCHITECTURE_BEFORE_AFTER.md`, `docs/refactoring/DECISIONS.md`, `docs/refactoring/PROGRESS.md`, `docs/refactoring/WORK_LOG.md`, `execution/refactoring/tasks.json`, `execution/refactoring/verification-matrix.json`, `execution/refactoring/evidence-index.json`, `execution/refactoring/checkpoint.json`.
- **증거** RF00-EV-001, RF00-EV-002, RF00-EV-003, RF00-EV-004 · INV-01, INV-13.
- **다음 작업** RF-01. 최종 deleted 마커만 실패하는 포트 회귀를 먼저 실행하고 PR #17과 비교

## RF-01 — 삭제와 세대 전환 안전성 / 2026-11-29T16:31:56+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `e1b87c24bc34`입니다.
- 수락 기준은 RF01-A, RF01-B, RF01-C, RF01-D, RF01-E입니다. 최종 deleted 마커만 실패하는 포트 회귀를 먼저 실행하고 PR #17과 비교부터 진행합니다.

## RF-02 — 콘텐츠 카탈로그 도메인 경계 / 2026-11-29T16:35:49+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `8d33eeeee7df`입니다.
- 수락 기준은 RF02-A, RF02-B, RF02-C, RF02-D, RF02-E입니다. 원본 3종의 ID·기능과 라우팅 판별을 대조하고 메타데이터와 카드 표현을 분리부터 진행합니다.

## RF-01 — 삭제와 세대 전환 안전성 / 2026-11-29T16:36:08+09:00

- 상태는 DONE입니다. 시작 기준 `e1b87c24bc34`, 코드 `044ca0c8d583`입니다.
- **재현과 원인** 기존 eraseOwned는 최종 마커 실패를 무시했고 초기 마커도 쓰지 못한 상태에서 DELETE를 실행했습니다. 이전 PR #17은 기준 main에 병합되지 않았습니다.
- **선택과 불변식** 초기 persist 실패는 서버 작업 전에 중단합니다. 확인한 204와 해당 세대의 로컬 완료를 분리합니다. storage 키·포맷, HTTP·lock 순서는 유지합니다.
- **실패와 재검증** 첫 타입 검사에서 새 상태를 화면 투영에 빠뜨렸습니다. 투영 추가 후 전체 검사가 통과했습니다. 브라우저 시작 시 UI Lab 결과가 없어 iframe 404가 발생했으며, 빌드 후 두 엔진을 완료했습니다.
- **한계** 최종/실패 마커가 모두 저장 불가능한 환경에서는 다른 탭의 진행 중 표시가 새로고침까지 이어질 수 있습니다.
- **수행 범위** 승인된 RF 범위를 Codex가 수정하고 검증했습니다. 제품 API·운영 데이터 변경은 없습니다.
- **변경 경로** `apps/web/app/settings/_components/SettingsPanel.tsx`, `apps/web/features/reading-sync/reading-view.ts`, `apps/web/features/reading-sync/store.ts`, `contracts/reading-sync-state.md`, `docs/adr/0003-deletion-generations.md`, `tests/unit/reading-sync.test.ts`.
- **증거** RF01-EV-001, RF01-EV-002, RF01-EV-003, RF01-EV-004 · INV-03, INV-04, INV-05, INV-06, INV-07.
- **다음 작업** RF-02. 원본 3종의 ID·기능과 라우팅 판별을 대조하고 메타데이터와 카드 표현을 분리

## RF-02 — 콘텐츠 카탈로그 도메인 경계 / 2026-11-29T16:42:00+09:00

- 상태는 DONE입니다. 시작 기준 `8d33eeeee7df`, 코드 `9406fb2d7ab7`입니다.
- **문제와 변경** 리더와 소개에서 판별 순서가 다르고 검색이 UI 카드 props를 받았습니다. 기존 원본 3종에서 메타데이터를 투영하고 모든 읽기 경로에 공통 ID 판별을 적용했습니다.
- **대안** 원고 타입을 합치거나 새 workspace package를 만들지 않고 앱에 메타데이터 정책만 추가했습니다. 앱 어댑터가 기존 카드 props를 조합합니다.
- **실패와 재검증** 타깃 프로젝트는 exactOptionalPropertyTypes를 사용해 추천 전달의 undefined를 명시했습니다. 진단용 Playwright 스크립트는 워크스페이스 직접 의존성인 @playwright/test를 써서 실행했습니다.
- **수행 범위** 기준 데이터와 링크/모션 그대로 Codex가 구현·검증했습니다. 성능 우위는 평가하지 않았습니다.
- **변경 경로** `apps/web/app/classics/[id]/page.tsx`, `apps/web/app/discover/_components/Discovery.tsx`, `apps/web/app/discover/page.tsx`, `apps/web/app/page.tsx`, `apps/web/app/read/[storyId]/_components/ReaderController.tsx`, `apps/web/app/read/[storyId]/page.tsx`, `apps/web/app/stories/[storyId]/page.tsx`, `apps/web/components/ClassicCard.tsx`, `apps/web/components/PreviewCollection.tsx`, `apps/web/components/preview/PreviewNotice.tsx`, `apps/web/components/story-card-props.ts`, `apps/web/features/completion/CompletionPanel.tsx`, `apps/web/lib/catalog-model.ts`, `apps/web/lib/catalog.ts`, `apps/web/lib/discovery-model.ts`, `apps/web/lib/preview-catalog.ts`, `tests/api/state.spec.ts`, `tests/e2e/public.spec.ts`, `tests/unit/catalog-model.test.ts`, `tests/unit/classic-catalog.test.ts`, `tests/unit/discovery-model.test.ts`.
- **증거** RF02-EV-001, RF02-EV-002, RF02-EV-003, RF02-EV-004, RF02-EV-005, RF02-EV-006 · INV-01, INV-02, INV-09, INV-10, INV-11, INV-12.
- **다음 작업** RF-07. 중복 query의 SSR/브라우저 차이를 재현하고 공통 정규화에 연결

## RF-07 — 탐색 query 정책의 단일 원본 / 2026-11-29T16:42:00+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `67651b2f22df`입니다.
- 수락 기준은 RF07-A, RF07-B, RF07-C, RF07-D입니다. 중복 query의 SSR/브라우저 차이를 재현하고 공통 정규화에 연결부터 진행합니다.

## RF-00 — 기준선과 구조 재조사 / 2026-11-29T16:44:24+09:00

- 상태는 DONE입니다. 시작 기준 `7525576f64b4`, 코드 `7525576f64b4`입니다.
- **기준선 복구** 동시 Docker 준비에서 공용 태그가 바뀌어 실패한 두 그룹을 동일 기준 소스에서 고정 이미지 ID와 재검증했습니다. 17개 최초 PASS, 성능·시각 재실행 PASS입니다. 별도 GitHub 기준 실행은 19개와 컨테이너 13건을 통과했습니다.
- **변경 경로** `docs/refactoring/ARCHITECTURE_BEFORE_AFTER.md`, `docs/refactoring/DECISIONS.md`, `docs/refactoring/PROGRESS.md`, `docs/refactoring/WORK_LOG.md`, `execution/refactoring/tasks.json`, `execution/refactoring/verification-matrix.json`, `execution/refactoring/evidence-index.json`, `execution/refactoring/checkpoint.json`.
- **증거** RF00-EV-001, RF00-EV-002, RF00-EV-003, RF00-EV-004, RF00-EV-005, RF00-EV-006, RF00-EV-007 · INV-01, INV-13.
- **다음 작업** RF-07. 중복 query의 SSR/브라우저 차이를 재현하고 공통 정규화에 연결

## RF-07 — 탐색 query 정책의 단일 원본 / 2026-11-29T16:44:24+09:00

- 상태는 DONE입니다. 시작 기준 `67651b2f22df`, 코드 `efc041c86fb5`입니다.
- **재현과 결정** GET의 반복 값은 기존 서버에서 비워지고 브라우저에서는 첫 값이 적용됐습니다. URLSearchParams와 같은 첫 값 정책을 서버까지 공유하도록 했습니다.
- **동작 보존** 기존 200ms 정규 URL 갱신, history, hydration 전 입력 복구와 브라우저 hook을 그대로 사용합니다.
- **수행 범위** Codex가 변경 전 실패와 변경 후 두 엔진을 확인했습니다.
- **변경 경로** `apps/web/app/discover/_components/Discovery.tsx`, `apps/web/app/discover/page.tsx`, `apps/web/lib/discovery-model.ts`, `tests/e2e/discovery-catalog.spec.ts`, `tests/unit/discovery-model.test.ts`.
- **증거** RF07-EV-001, RF07-EV-002, RF07-EV-003 · INV-01, INV-02, INV-09, INV-11.
- **다음 작업** RF-03. store의 ACK·CAS·snapshot·retry 경로와 lock/fence 소유권을 표로 고정

## RF-03 — Reading Sync 내부 책임 분리 / 2026-11-29T16:44:24+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `69dc67893fea`입니다.
- 수락 기준은 RF03-A, RF03-B, RF03-C, RF03-D, RF03-E, RF03-F입니다. store의 ACK·CAS·snapshot·retry 경로와 lock/fence 소유권을 표로 고정부터 진행합니다.

## RF-03 — Reading Sync 내부 책임 분리 / 2026-11-29T16:45:48+09:00

- 상태는 IN_PROGRESS입니다. 시작 기준 `69dc67893fea`, 코드 `54e94deb7673`입니다.
- **부분 체크포인트** ACK 검증, revision 비교와 최신 의도 분리에서 46개 표적 단위 검사를 확인했습니다. snapshot 채택의 epoch 비교와 완료 뒤 재독 비교는 순수 함수로 이동했습니다. await, 큐, 저장, notify는 store에 유지합니다.
- **증거** RF03-EV-001, RF03-EV-002 · INV-03, INV-04, INV-05, INV-06, INV-07, INV-08, INV-10, INV-11, INV-12, INV-13.
- **다음 작업** RF-03. 5xx와 409를 구별하는 새 회귀를 실행한 뒤 순수 retry 정책을 추출

## RF-03 — Reading Sync 내부 책임 분리 / 2026-11-29T16:48:26+09:00

- 상태는 IN_PROGRESS입니다. 시작 기준 `69dc67893fea`, 코드 `d68f45b8254f`입니다.
- **부분 체크포인트** 503 오류의 코드를 확정 CAS로 읽어 재전송을 조기에 수행하는 동작을 재현했습니다. HTTP 409와 코드가 함께 확인될 때만 기존 한 번 rebase를 허용합니다. 피드백 분류와 retry 지연에 I/O를 넣지 않았습니다.
- **복구** 첫 lint에서 기존 prefsFromDto import가 남아 제거한 뒤 전체 정적 검사와 단위 179건이 통과했습니다.
- **증거** RF03-EV-001, RF03-EV-002, RF03-EV-003, RF03-EV-004 · INV-03, INV-04, INV-05, INV-06, INV-07, INV-08, INV-10, INV-11, INV-12, INV-13.
- **다음 작업** RF-03. rf03-integration 실행 결과에서 ACK·DB receipt·세대·피드백과 브라우저 재실행 확인

## RF-03 — Reading Sync 내부 책임 분리 / 2026-11-29T16:49:55+09:00

- 상태는 DONE입니다. 시작 기준 `69dc67893fea`, 코드 `90317b513b05`입니다.
- **동기화 책임** ACK, epoch 채택, completion 이후 anchor 비교와 retry/feedback 정책은 입력으로 결과를 반환합니다. store가 publish·lock·저장·실행 순서를 계속 소유합니다.
- **데이터 계약** 저장 키·v1 본문·상한·30일 유효기간·OpenAPI 생성물과 단일 store를 유지합니다. 기존 persisted/legacy fixture와 409, 지연 ACK, 마커 복구를 실행했습니다.
- **한계와 수행 범위** 격리 브라우저 프로필 강제 종료와 bfcache는 실기기 장애와 별도입니다. Codex가 구현 및 검증했습니다.
- **변경 경로** `apps/web/features/reading-sync/reconciliation.ts`, `apps/web/features/reading-sync/retry-policy.ts`, `apps/web/features/reading-sync/store.ts`, `contracts/reading-sync-state.md`, `tests/unit/reading-sync.test.ts`, `tests/unit/sync-reconciliation.test.ts`.
- **증거** RF03-EV-001, RF03-EV-002, RF03-EV-003, RF03-EV-004, RF03-EV-005, RF03-EV-006 · INV-03, INV-04, INV-05, INV-06, INV-07, INV-08, INV-10, INV-11, INV-12, INV-13.
- **다음 작업** RF-06. 화면별 구독·명령 inventory 후 단일 store의 권한과 수명주기를 보존하며 facade 정리

## RF-06 — 읽기 기록 공개 인터페이스 세분화 / 2026-11-29T16:49:55+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `36cca70a34fe`입니다.
- 수락 기준은 RF06-A, RF06-B, RF06-C, RF06-D입니다. 화면별 구독·명령 inventory 후 단일 store의 권한과 수명주기를 보존하며 facade 정리부터 진행합니다.

## RF-06 — 읽기 기록 공개 인터페이스 세분화 / 2026-11-29T16:53:41+09:00

- 상태는 DONE입니다. 시작 기준 `36cca70a34fe`, 코드 `11213e9fd146`입니다.
- **분리 범위** 화면에 sync internals를 노출하지 않고 사용하는 조회/명령만 반환합니다. 기존 local cache와 하나의 createSyncStore, write gate와 mount ref count를 유지합니다.
- **실패와 재검증** 첫 브라우저 fixture는 캐시와 큐를 지웠으나 기존 preference intent/binding을 남겨 정상적인 동일 요청 재전송이 있었습니다. 캐시 없는 조건을 일관되게 준비하고 GET-only 기대값 및 실제 수명주기를 통과했습니다.
- **비교 한계** 비교 가능한 render/commit 측정은 하지 않았습니다. Codex가 구조와 브라우저 동작을 검증했습니다.
- **변경 경로** `apps/web/app/read/[storyId]/_components/ClassicReader.tsx`, `apps/web/app/read/[storyId]/_components/ReaderController.tsx`, `apps/web/app/settings/_components/SettingsPanel.tsx`, `apps/web/app/stories/[storyId]/_components/ClassicOpenAction.tsx`, `apps/web/app/stories/[storyId]/_components/StoryActions.tsx`, `apps/web/features/completion/CompletionPanel.tsx`, `apps/web/features/completion/FeedbackForm.tsx`, `apps/web/features/library/Library.tsx`, `apps/web/features/reading-sync/reading-view.ts`, `apps/web/features/reading-sync/use-reading-records.ts`, `apps/web/features/reading-sync/use-reading-sync.ts`, `tests/e2e/public-domain-classics.spec.ts`.
- **증거** RF06-EV-001, RF06-EV-002 · INV-03, INV-05, INV-06, INV-07, INV-08, INV-09, INV-11.
- **다음 작업** RF-05. viewport·앵커 복원과 dialog focus의 변경 전 동작을 검증하고 필요한 책임만 추출

## RF-05 — ReaderController 책임 분리 / 2026-11-29T16:53:41+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `a236561669d9`입니다.
- 수락 기준은 RF05-A, RF05-B, RF05-C, RF05-D, RF05-E입니다. viewport·앵커 복원과 dialog focus의 변경 전 동작을 검증하고 필요한 책임만 추출부터 진행합니다.

## RF-05 — ReaderController 책임 분리 / 2026-11-29T16:57:39+09:00

- 상태는 DONE입니다. 시작 기준 `a236561669d9`, 코드 `417158688fc0`입니다.
- **책임 구현** 위치 조정 hook, 고전/오리지널 공통 설정 대화상자, 명시 완독 앵커를 분리했습니다. settings→layout focus, contentHash+ready 재마운트, 공통 SSR 본문과 fallback을 유지합니다.
- **실패와 재검증** 첫 모바일 캡처가 paint 전에 찍혔습니다. 글꼴과 화면 프레임이 안정된 뒤 다시 열어 확인했습니다. 테스트 UI 임계값은 변경하지 않았습니다.
- **수행 범위** 기존 설정과 본문 렌더 동작을 Codex가 두 엔진 및 모바일 시각 확인으로 검증했습니다.
- **변경 경로** `apps/web/app/read/[storyId]/_components/ClassicReader.tsx`, `apps/web/app/read/[storyId]/_components/ReaderController.tsx`, `apps/web/app/read/[storyId]/_components/ReaderSettingsDialog.tsx`, `apps/web/app/read/[storyId]/_components/use-reading-position.ts`, `apps/web/features/completion/CompletionPanel.tsx`.
- **증거** RF05-EV-001, RF05-EV-002, RF05-EV-003, RF05-EV-004, RF05-EV-005 · INV-02, INV-03, INV-05, INV-08, INV-09, INV-10, INV-11.
- **다음 작업** RF-04. 각 효과의 OS·사용자 설정·장치 gate와 실행/해제 책임 비교

## RF-04 — 효과별 Motion Policy / 2026-11-29T16:57:39+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `ba653522451f`입니다.
- 수락 기준은 RF04-A, RF04-B, RF04-C, RF04-D입니다. 각 효과의 OS·사용자 설정·장치 gate와 실행/해제 책임 비교부터 진행합니다.

## RF-04 — 효과별 Motion Policy / 2026-11-29T17:01:11+09:00

- 상태는 DONE입니다. 시작 기준 `ba653522451f`, 코드 `06fdf2251539`입니다.
- **경계** 모션 정책은 값과 미디어 질의를 반환합니다. CSS와 각 렌더러의 실행·취소·정리는 그대로입니다. 앱 설정을 홈/탐색에 적용하는 변경은 범위에 포함하지 않았습니다.
- **실행 결과** OS 감소, 애니메이션 지원 여부와 기존 전환을 두 엔진에서 검증했습니다. Chromium에서 포털 생성·해제 반복과 화면 밖 RAF를 확인했습니다.
- **수행 범위** Codex가 코드 및 시각·브라우저 검증을 수행했습니다. 실제 GPU·사용자 측정과 별개입니다.
- **변경 경로** `apps/web/components/CinematicPrologue.tsx`, `apps/web/components/CoverPortalLayer.tsx`, `apps/web/components/useCatalogFlip.ts`, `apps/web/features/completion/CompletionPanel.tsx`, `apps/web/features/reading-sync/use-reading-records.ts`, `apps/web/lib/motion-policy.ts`, `tests/unit/motion-policy.test.ts`.
- **증거** RF04-EV-001, RF04-EV-002, RF04-EV-003, RF04-EV-004 · INV-02, INV-08, INV-09, INV-10, INV-11.
- **다음 작업** RF-08. 실제 공개 export·props, UI Lab과 외부 tarball 소비 계약 대조

## RF-08 — 디자인 시스템 계약 갱신 / 2026-11-29T17:01:11+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `eba922d368d1`입니다.
- 수락 기준은 RF08-A, RF08-B, RF08-C, RF08-D입니다. 실제 공개 export·props, UI Lab과 외부 tarball 소비 계약 대조부터 진행합니다.

## RF-08 — 디자인 시스템 계약 갱신 / 2026-11-29T17:03:07+09:00

- 상태는 DONE입니다. 시작 기준 `eba922d368d1`, 코드 `84d6b431c79e`입니다.
- **계약 정리** 16개 UI Lab 사용 컴포넌트를 공개 진입점에 연결했습니다. StoryCard의 linkComponent/renderCover/action, ResponsiveAsset sizes/className, Dialog/Sheet 및 툴바의 실제 옵션을 기록했습니다.
- **검증 범위** 변경한 래퍼는 UI Lab 예제입니다. 공유 패키지와 제품 표면의 exports·렌더는 유지했으며 기존 경로를 외부 설치로 확인했습니다.
- **변경 경로** `apps/ui-lab/src/Components.stories.tsx`, `design/components.yaml`, `docs/02_DESIGN_SYSTEM.md`, `tools/consumer-template/main.tsx`.
- **증거** RF08-EV-001, RF08-EV-002, RF08-EV-003, RF08-EV-004, RF08-EV-005 · INV-09, INV-10, INV-11, INV-13.
- **다음 작업** RF-09. 실제 import/pure 정책을 검사기에서 고정하고 실패·원복 fixture 확인

## RF-09 — 기능 경계 자동 검증 / 2026-11-29T17:03:07+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `e48e6b6cdf8f`입니다.
- 수락 기준은 RF09-A, RF09-B, RF09-C입니다. 실제 import/pure 정책을 검사기에서 고정하고 실패·원복 fixture 확인부터 진행합니다.

## RF-09 — 기능 경계 자동 검증 / 2026-11-29T17:05:02+09:00

- 상태는 IN_PROGRESS입니다. 시작 기준 `e48e6b6cdf8f`, 코드 `44b094a68b9c`입니다.
- **부분 체크포인트** 순수 policy와 원문 data module의 보호를 추가했습니다. 수정 전 두 negative control이 기대한 실패를 놓쳤고, 새 검사와 원복 확인이 통과했습니다.
- **증거** RF09-EV-001, RF09-EV-002 · INV-11, INV-12, INV-13.
- **다음 작업** RF-09. 현재 후보가 main과 맞는지 확인하고 격리 checkout full CI와 draft PR CI를 실행

## RF-99 준비 / 통합 브랜치 확인

- 검증용 초안 [PR #35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35)를 공개 기준 `7525576`에 열었습니다. 운영에 병합하거나 배포하지 않았습니다.
- 읽기 전용 감사에서 기준선 성능·시각 초기 실패의 환경 설명과 RF-09 중간 변경 경로 연결이 빠진 것을 확인해 원장에 보완했습니다. 이 감사는 기존 수락 결과나 변경 기준을 완화하지 않습니다.

## RF-09 — 기능 경계 자동 검증 / 2026-11-29T17:14:42+09:00

- 상태는 DONE입니다. 시작 기준 `e48e6b6cdf8f`, 코드 `44b094a68b9c`입니다.
- **경계 동작** 의도한 위반 두 가지가 기존 검사에서 통과해 수정 전 fixture가 실패했습니다. 신규 순수성, 원문 직접 import 경로와 대표 기존 server-only·sync private 조건을 각각 검출하도록 변경했습니다.
- **계약** TypeScript module resolution을 계속 사용합니다. CSS·실제 renderer·네트워크 순서와 생성 계약을 그대로 둡니다. store가 전송 오류에서 검증된 필드만 추출합니다.
- **통합 확인** 정상 소스 및 생성 계약·production build·외부 소비와 로컬 전체 19개 검사가 통과했습니다. 코드와 동일한 트리의 컨테이너와 원격 상태는 RF-99에 연결합니다.
- **변경 경로** `apps/web/features/reading-sync/retry-policy.ts`, `apps/web/features/reading-sync/store.ts`, `contracts/package-boundaries.json`, `tests/unit/package-boundaries.test.ts`, `tools/check-boundaries.mjs`.
- **증거** RF09-EV-001, RF09-EV-002, RF09-EV-003 · INV-11, INV-12, INV-13.
- **다음 작업** RF-99. 최종 코드에서 전체 CI·컨테이너·시각 검수, 원장 감사, PR CI 및 최종 보고

## RF-99 — 최종 통합 검증 및 누락 감사 / 2026-11-29T17:14:42+09:00

- 상태는 IN_PROGRESS입니다. 기준은 `4c388c651aa9`입니다.
- 수락 기준은 RF99-A, RF99-B, RF99-C, RF99-D, RF99-E, RF99-F입니다. 최종 코드에서 전체 CI·컨테이너·시각 검수, 원장 감사, PR CI 및 최종 보고부터 진행합니다.

## RF-99 — 최종 통합 검증 및 누락 감사 / 2026-11-29T17:17:44+09:00

- 상태는 IN_PROGRESS입니다. 시작 기준 `4c388c651aa9`, 코드 `493e49a21ed5`입니다.
- **통합 검증** 로컬 도구로 전체 19개와 컨테이너 13건이 통과했습니다. 시각 104장 중 동일 해시인 43장 기존 관찰 연결, 61장 열람 및 기준과 달라진 7장 확대 비교를 했습니다. 현재 fingerprint 검증에서도 통과했습니다.
- **검토 범위** 합성 DB와 QA 브라우저만 사용했습니다. GitHub 초안의 검사와 최종 소스 증거 연결을 계속합니다.
- **변경 경로** `docs/public/architecture.md`, `docs/public/case-study.md`, `docs/public/runbook.md`, `PROGRESS.md`, `RELEASE_REPORT.md`, `execution/refactoring/audit.mjs`.
- **증거** RF99-EV-001, RF99-EV-002, RF99-EV-003, RF99-EV-004, RF99-EV-005 · INV-01, INV-02, INV-03, INV-04, INV-05, INV-06, INV-07, INV-08, INV-09, INV-10, INV-11, INV-12, INV-13.
- **다음 작업** RF-99. gh run view 46240963263에서 검증 완료를 확인하고 allowlisted 요약과 실제 tree를 대조한 뒤 보고서와 종료 감사를 커밋

## RF-99 — 최종 통합 검증 및 누락 감사 / 2026-11-29T17:23:06+09:00

- 상태는 DONE입니다. 시작 기준 `4c388c651aa9`, 코드 `066d8bb28414`입니다.
- **원격 증거** GitHub Actions 19개와 Docker smoke 13개 PASS를 다운로드했습니다. 정확한 PR head와 합성 병합 SHA가 로컬에서 테스트한 tree와 일치합니다.
- **검증 범위** 총 11개 RF와 수락 51개, V01~V12를 확인했습니다. 임시 DB를 소유 확인 후 제거했습니다. 제품 release ready 판정은 별도입니다.
- **실패 기록** 감사에서 찾은 환경 설명 및 파일 소유권 누락을 보완했습니다. 지역 테스트의 QA 이미지 태그 충돌은 동일 기준 소스에 고정 이미지 확인 뒤 재검증했습니다.
- **Git 상태** 초안 PR에서 사용자 검토 대기입니다. main 병합 및 운영 배포는 수행하지 않았습니다.
- **검증 주체** 사용자는 실행계획을 승인했고 Codex가 코드·도구·시각 검토를 수행했습니다. 사람과 실제 기기 평가를 집계하지 않았습니다.
- **변경 경로** `PROGRESS.md`, `RELEASE_REPORT.md`, `docs/public/architecture.md`, `docs/public/case-study.md`, `docs/public/runbook.md`, `execution/refactoring/audit.mjs`, `execution/refactoring/integration-verification.json`, `docs/refactoring/FINAL_REPORT.md`.
- **증거** RF99-EV-001, RF99-EV-002, RF99-EV-003, RF99-EV-004, RF99-EV-005, RF99-EV-006, RF99-EV-007 · INV-01, INV-02, INV-03, INV-04, INV-05, INV-06, INV-07, INV-08, INV-09, INV-10, INV-11, INV-12, INV-13.
- **다음 작업** 종료. RF 범위가 끝났습니다. 검토용 초안 PR #35가 열려 있으며 병합과 운영 배포에는 별도 승인이 필요합니다.

## RF-99 — 새 체크아웃 재현 / 2026-11-29T17:24:40+09:00

- 일반 브랜치 clone에는 이전 합성 병합 객체가 포함되지 않아 첫 감사가 종료 코드 1로 실패했습니다. 실제 후보의 head/tree와 Actions 영수증을 대조할 수 있도록 수정했습니다. 새 checkout에서 다시 감사해 11개 RF, 수락 기준 51개 및 그룹 12개가 통과했습니다. 제품 소스와 검증 계약은 그대로입니다. RF99-EV-008 · RF99-EV-009
