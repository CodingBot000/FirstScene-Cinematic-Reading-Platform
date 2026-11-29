# FirstScene 아키텍처 변경 전후

## 변경 전

공개 기준은 `7525576f64b4501fe73a4c8edcc9863417381538`이고 최초 공개 기준은 `a75e1c2f6305b6761d71ace963df2d51d8b8479b`다. 두 스냅샷 사이에 읽기 큐·네트워크·조회 분리, 고전 전사본 서버 렌더링, 모션 수명주기, 패키지 및 클라이언트의 서버 전용 코드 접근 검사와 생성 계약 검증이 도입됐다. 기존 기능은 이후 작업의 기준으로 삼는다. [공개 구조](../public/architecture.md) · [동기화 계약](../../contracts/reading-sync-state.md) · [기준 CI](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46173135189)

| 경로 | 기준 소유권과 확인할 문제 | RF |
|---|---|---|
| `reading-sync/store.ts`, 설정 패널 | 한 store가 삭제와 reset 세대를 관리한다. 최종 마커 쓰기 결과와 브라우저 상태 표시가 일치하는지 확인한다. | RF-01 |
| `catalog.ts`, `classic-catalog.ts`, `preview-catalog.ts`, 읽기·소개 라우트 | 원본은 분리돼 있으며 읽기 가능 분류와 ID 판별은 라우트마다 있다. 탐색 모델의 입력이 UI 카드 props다. | RF-02 |
| `discovery-model.ts`, 탐색 라우트, `useDiscoveryQuery.ts` | 서버와 브라우저가 들어온 쿼리를 각각 정규화한다. 브라우저 hook은 history 및 사용자 입력도 관리한다. | RF-07 |
| `reading-sync/store.ts`, `outbox.ts`, `transport.ts`, `local-store.ts` | DB가 확정 행 및 receipt를 소유한다. 로컬 캐시와 outbox는 별도 책임이다. ACK/CAS/retry 정책은 비동기 store에 남아 있다. | RF-03 |
| `use-reading-records.ts`, `use-reading-sync.ts` | facade가 로컬과 원격 스냅샷 및 내부 명령을 모두 노출한다. 읽기 시작 링크도 전체 인터페이스를 사용한다. | RF-06 |
| `ReaderController.tsx`, `reader-react` | 앱이 복원 입력과 설정·목차·완독을 조합하고 리더 패키지가 기하와 렌더러 수명을 관리한다. | RF-05 |
| `StoryCoverTransition`, 장면·도장·Flip·포털 어댑터 | 화면별로 OS 접근성, 독서 설정, 뷰포트와 실행 기능을 조합한다. | RF-04 |
| `packages/ui`, `design/components.yaml`, UI Lab | UI와 Reader의 공개 진입점 및 외부 Vite 소비가 이미 존재한다. 명세의 링크/이미지 조합 옵션을 대조한다. | RF-08 |
| `contracts/package-boundaries.json`, `tools/check-boundaries.mjs` | TS module resolver가 workspace exports, 순환, 서버 전용 경로와 읽기 내부 호출 접근을 막는다. | RF-09 |

## 기존 검증 기준

- 콘텐츠·출처·라우트·no-JS와 작은 뷰포트는 `public-domain-classics.spec.ts`, `discovery-catalog.spec.ts`, `public.spec.ts` 및 `assets:verify`를 따른다.
- 삭제와 저장 정합성은 `reading-sync.test.ts`, `sync.spec.ts`, `deletion.spec.ts`, `reading-recovery.chromium.spec.ts`, `tests/api`와 격리 DB에 연결한다.
- 홈·탐색·상세·본문·서재·설정의 production 렌더는 기존 시각 캡처와 비교한다. 모션·성능·접근성은 현행 기준과 검증 도구를 사용한다.
- 경계·계약·패키지 독립성은 `check:boundaries`, `check:generated-contracts`, `storybook:build`, `pack:smoke`로 확인한다. GitHub는 전체 CI와 컨테이너 검사를 별도로 실행한다.
