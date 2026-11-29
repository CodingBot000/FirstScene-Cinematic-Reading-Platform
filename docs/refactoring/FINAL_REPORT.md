# FirstScene 아키텍처 리팩토링 최종 보고서

| ID | 제목 | 심각도 | 우선순위 | 최종 상태 | 수락 통과/전체 | 변경 핵심 | 코드 SHA/PR | 검증 증거 | 남은 문제 |
|---|---|---|---|---|---:|---|---|---|---|
| RF-00 | 기준선과 구조 재조사 | REQUIRED | P0 | DONE | 5/5 | 공개 main 동일 SHA, 자동 기준과 실제 구조 매핑 확보 | [7525576](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/7525576f64b4501fe73a4c8edcc9863417381538) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF00-EV-001`, `RF00-EV-004`, `RF00-EV-002`, `RF00-EV-006`, `RF00-EV-007`, `RF00-EV-003` | — |
| RF-01 | 삭제와 세대 전환 안전성 | HIGH_CONDITIONAL | P1 | DONE | 5/5 | 공유 세대·204·로컬 정리를 따로 확인 | [044ca0c](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/044ca0c8d5839185647ab219c4dd6438f1be0b8f) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF01-EV-002`, `RF01-EV-003` | — |
| RF-02 | 콘텐츠 카탈로그 도메인 경계 | MEDIUM_HIGH | P1 | DONE | 5/5 | 공통 작품 판별·정적 params와 검색 입력 분리 | [9406fb2](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/9406fb2d7ab7b8a66bcf56ba137db4043f8be438) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF02-EV-001`, `RF02-EV-002`, `RF02-EV-003`, `RF02-EV-004` | — |
| RF-07 | 탐색 query 정책의 단일 원본 | LOW | P2 | DONE | 4/4 | 반복 키 첫 값·NFC·필터 규칙을 두 진입점에서 공유 | [efc041c](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/efc041c86fb5f3ae586dcf7bb9318caed088f59b) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF07-EV-002`, `RF07-EV-003` | — |
| RF-03 | Reading Sync 내부 책임 분리 | MEDIUM_HIGH | P1 | DONE | 6/6 | ACK·스냅샷·backoff·feedback 판단과 effect 순서 분리 | [54e94de](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/54e94deb7673de7a980872247190b5e2bd582a8d) · [d68f45b](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/d68f45b8254f19a2f3214a85471e24f1581f347c) · [90317b5](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/90317b513b0533ac4206340d83694132f615b29a) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF03-EV-002`, `RF03-EV-004`, `RF03-EV-005`, `RF03-EV-006` | — |
| RF-06 | 읽기 기록 공개 인터페이스 세분화 | MEDIUM | P2 | DONE | 4/4 | 화면별 조회·명령과 공용 수명주기 분리 | [11213e9](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/11213e9fd1467eeb915065fc3696d9a8844711a1) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF06-EV-001`, `RF06-EV-002` | — |
| RF-05 | ReaderController 책임 분리 | MEDIUM | P2 | DONE | 5/5 | 복원·설정 역할 분리와 기존 Reader/완독 동등성 | [4171586](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/417158688fc00dab02da3f297e1ce30593a694a1) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF05-EV-002`, `RF05-EV-003`, `RF05-EV-001`, `RF05-EV-004` | — |
| RF-04 | 효과별 Motion Policy | MEDIUM | P2 | DONE | 4/4 | 기존 표면별 OS·앱·기기 조건을 재사용 | [06fdf22](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/06fdf22515390ba8904380c0eac6220aaad692d5) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF04-EV-001`, `RF04-EV-002`, `RF04-EV-003` | — |
| RF-08 | 디자인 시스템 계약 갱신 | LOW | P3 | DONE | 4/4 | 카드 합성·반응형 이미지·포커스 계약과 기존 export 확인 | [84d6b43](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/84d6b431c79e70db6e8779c7b3ddf39fc790f3f9) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF08-EV-001`, `RF08-EV-002`, `RF08-EV-003` | — |
| RF-09 | 기능 경계 자동 검증 | LOW | P3 | DONE | 3/3 | 실제 TS 경계로 순수 판단과 비공개 원문 경로 보호 | [44b094a](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/44b094a68b9caa2a3cc37e9fe554f68089e40142) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF09-EV-002`, `RF09-EV-003` | — |
| RF-99 | 최종 통합 검증 및 누락 감사 | REQUIRED | P0 | DONE | 6/6 | 같은 소스에서 전체·시각·Docker·원격 및 누락 감사 통과 | [0c3e2c4](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/0c3e2c4f8069a8d2d96dd471f0afdb2823997298) · [493e49a](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/493e49a21ed5f45f594e9a3dc71e0163294026af) · [066d8bb](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/066d8bb28414bceea735e6c27c3cd54f1bed7771) · [bcab84d](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/bcab84db50e111ffedc4ae341727271d1f2c03ce) · [#35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | `RF99-EV-001`, `RF99-EV-002`, `RF99-EV-005`, `RF99-EV-003`, `RF99-EV-004`, `RF99-EV-006`, `RF99-EV-007`, `RF99-EV-009` | — |

**REFACTORING_VERIFIED** · `main` 병합 및 운영 스모크 통과 · 2026-11-29 KST

전체 11개 중 구현과 검증 완료 11개, 변경 불필요 검증 0개, 차단 0개, 실패 0개, 미완료 0개입니다. [상태 원장](../../execution/refactoring/tasks.json) · [수락 기준과 그룹](../../execution/refactoring/verification-matrix.json) · [증거 색인](../../execution/refactoring/evidence-index.json)

| 수락 상태 | 건수 |
|---|---:|
| PASS | 51 |
| FAIL | 0 |
| NOT_RUN | 0 |
| BLOCKED | 0 |
| NOT_APPLICABLE | 0 |

| 검증 그룹 | 결과 | 확인 내용 | 증거 ID |
|---|---|---|---|
| V01 | PASS | 경계와 생성 계약 | `RF00-EV-002`, `RF02-EV-001`, `RF03-EV-004`, `RF06-EV-001`, `RF09-EV-002`, `RF99-EV-002` |
| V02 | PASS | 콘텐츠·원문·라우트 | `RF02-EV-002`, `RF02-EV-003`, `RF02-EV-004`, `RF07-EV-003` |
| V03 | PASS | 검색과 URL | `RF07-EV-002`, `RF07-EV-003` |
| V04 | PASS | 정합성·ACK·outbox | `RF01-EV-002`, `RF03-EV-004`, `RF03-EV-005`, `RF06-EV-002` |
| V05 | PASS | 삭제·세대·복구 | `RF01-EV-002`, `RF01-EV-003`, `RF03-EV-005`, `RF03-EV-006`, `RF06-EV-002` |
| V06 | PASS | 실제 DB와 API | `RF02-EV-003`, `RF03-EV-005`, `RF99-EV-002` |
| V07 | PASS | 리더·서재·설정 | `RF05-EV-002`, `RF05-EV-003`, `RF06-EV-002`, `RF99-EV-002` |
| V08 | PASS | 효과 정책과 수명주기 | `RF04-EV-001`, `RF04-EV-002`, `RF05-EV-002`, `RF06-EV-002` |
| V09 | PASS | 접근성·시각·패키지 | `RF08-EV-003`, `RF99-EV-003`, `RF99-EV-004` |
| V10 | PASS | 성능·지연 로딩 | `RF02-EV-004`, `RF04-EV-003`, `RF05-EV-004`, `RF99-EV-002` |
| V11 | PASS | 경계 위반 검출과 원복 | `RF09-EV-002`, `RF99-EV-001` |
| V12 | PASS | 전체 CI와 컨테이너 | `RF99-EV-002`, `RF99-EV-006` |

## 통합 검증

- 로컬 `check:ci` 19/19 그룹과 Docker smoke 13/13을 통과했습니다. 단위 185, PostgreSQL 24, API 25, Chromium 96, Linux WebKit 90, 접근성 2건입니다. 브라우저는 Playwright 1.65.1, DB는 격리 PostgreSQL 17.12입니다. [통합 요약](../../execution/refactoring/integration-verification.json)
- 시각 16그룹·104장을 수집했습니다. 기존 검토와 바이트 해시가 같은 43장은 해당 관찰을 연결했습니다. 새 검토 대상 61장은 화면을 직접 열어 확인했고, 같은 환경의 기준 캡처와 다른 7장은 변화 영역을 대조했습니다. 새 review index의 SHA-256은 `34cca7af6db96f3c2f53e46b6b71a0e0088ab160fd9dcb4bc82be5e7daece6a1`입니다. `test:visual -- --verify-review`에서 현재 소스와 캡처를 통과했습니다. 사람 평가, 실기기 검증 및 네이티브 200% 확대 재검증은 이번 후보에서 수행하지 않았습니다.
- 기존 성능 예산을 유지했습니다. 로컬 navigation 9회와 기존 브라우저 성능 검사 4건이 통과했습니다. 동일 제품 코드에서 단위·실제 PostgreSQL과 lost ACK 영수증, 공개 SSR·무 JS, CSS 대체와 GPU 해제를 다시 검사했습니다. 구조 변경에 따른 렌더 속도 개선률은 산정하지 않았습니다.

## 소스와 변경 범위

- 공개 기준은 `7525576f64b4501fe73a4c8edcc9863417381538`이며 작업 브랜치는 `codex/firstscene-architecture-refactor`입니다. 승인 계획 FS-RF-001 v1.0의 SHA-256은 `a4df5cd55b3d2391479aaa982b3787ac03dae2b096e9c0ea1e28004bc0f719b3`입니다.
- 검증한 로컬 커밋은 `0c3e2c4f8069a8d2d96dd471f0afdb2823997298`이며 Git tree는 `8c82ce2edfc22ac2d8577ae8922ea757d5527f70`입니다. GitHub에서 처음 검사한 PR head `0c3e2c4f8069a8d2d96dd471f0afdb2823997298`의 병합 후보 `e63724bcbe6d8e23ef3ff3242b5a7b2b035644f4`도 같은 tree를 사용했습니다. GitHub CI 19개와 Docker smoke 13건을 확인했습니다. 최종 문서와 원장 후속 커밋은 같은 제품 코드 및 테스트를 유지합니다. [첫 통합 Actions](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46240963263) · [PR 검사](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35/checks)
- 실제 변경 경로를 RF 원장과 대조했습니다. API/OpenAPI, PostgreSQL 저장과 schema/migration, 기존 브라우저 storage 키·포맷, lockfile과 기존 QA 규칙에는 계약 변경이 없습니다. 부정 대조 fixture를 실행해 정책 위반과 누락을 각각 검출한 뒤 원복을 확인했습니다. [설계 전후](ARCHITECTURE_BEFORE_AFTER.md) · [설계 선택](DECISIONS.md) · [실패·복구 기록](WORK_LOG.md)
- 기존 브라우저의 삭제 마커가 계속 저장되지 않으면 현재 탭은 중단하고 다른 탭은 새로고침까지 진행 상태를 보여 줄 수 있습니다. 브라우저 새 세대 시작에서는 마커 저장을 먼저 확인합니다. 탐색의 중복 키는 서버와 브라우저에서 모두 첫 값으로 해결하고, 5xx에 포함된 충돌 코드는 기존 요청으로 재시도합니다. 사용자 동작 범위에 영향을 주는 선택과 이유를 설계 기록에 남겼습니다.

## GitHub와 출시 상태

- PR #35를 리뷰 가능 상태로 전환한 뒤 CI와 Vercel 검사가 성공한 head `f313e7f00f19e9a95bd0d9500b688112d1e6b3dd`를 2026-11-29 19:08:59 KST에 `main`에 병합했습니다. 병합 커밋 `a22abc316641bee796590e0a95a5071715cce831`의 트리는 검증된 PR head와 일치합니다. [PR #35](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) · [병합 커밋](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/commit/a22abc316641bee796590e0a95a5071715cce831)
- 병합 커밋의 `main` push CI에서 19/19개 검사 그룹과 Docker smoke 13/13건을 통과했습니다. 단위 185건, PostgreSQL 24건, API 25건, Chromium 96건, Linux WebKit 90건입니다. 실패와 생략은 0건입니다. [병합 커밋 Actions](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46250868640)
- Vercel의 `firstscene` 운영 배포 `dpl_8n59UNUxVJ1DQ24627nk3bk8SAmC`가 2026-11-29 19:10:00 KST에 `READY`가 됐습니다. 스모크 전에 운영 도메인에서 병합 SHA를 확인했고, 스모크 직후 2026-11-29 19:13:59 KST에도 같은 배포가 연결되어 있었습니다. [Vercel 배포](https://vercel.com/miracle3days-projects/firstscene/8n59UNUxVJ1DQ24627nk3bk8SAmC) · [운영 URL](https://firstscene-one.vercel.app)

### 운영 URL 스모크

HTTPS GET 32/32건이 통과했습니다. 아래 HTTP 상태와 실제 화면에서 확인한 결과를 함께 기록했습니다.

| 범위 | 결과 |
|---|---|
| 홈·탐색 | `/`와 `/discover?status=ready` HTTP 200 및 탐색의 읽기 가능 작품 22편 표시 |
| 소개·본문 | 오리지널 2편과 고전 「동백꽃」의 소개 및 본문 모두 HTTP 200. 오리지널 각 36개 읽기 단위가 SSR로 표시되고 고전 출처 링크 확인 |
| 서재·설정 | `/library`, `/settings` HTTP 200 |
| 상태 확인 | `/health/live` HTTP 200, `/health/ready` HTTP 200 및 각 JSON 상태 `ok` |
| 경로와 접근 제어 | 기존 고전 주소 HTTP 308 → `/read/classic-camellias`, 예정작 직접 읽기 HTTP 404, 쿠키 없는 `/api/v1/me` HTTP 401 및 세션 미발급 |
| 공개 이미지 | 오리지널 에셋 16종과 고전 표지 샘플의 AVIF 17건 HTTP 200, 크기와 SHA-256이 매니페스트와 일치 |
| 모바일 브라우저 | Chromium 390×844·JavaScript 비활성에서 5/5건 통과. 탐색에서 고전 소개 및 본문으로 이동, 출처 링크, 오리지널 제목과 서재 안내 확인 |

스모크는 읽기 전용으로 수행했습니다. 운영 세션 발급·저장·삭제와 롤백은 미실행입니다. 병합 CI 요약과 스모크 원본의 SHA-256을 검증 원장에 기록했습니다. [운영 검증 원장](../../execution/refactoring/integration-verification.json)

- 제품 출시 판정은 기존 [출시 보고서](../../RELEASE_REPORT.md)를 따릅니다. 사용자 승인 범위에 따라 Codex가 병합, 운영 배포 확인, 스모크와 증거 갱신을 수행했습니다.

## 재현

1. 승인 기준과 작업 커밋은 체크포인트로 확인합니다. `node execution/refactoring/audit.mjs`로 수락 기준과 변경 파일, 증거 및 보고서의 일치 여부를 검사합니다. [체크포인트](../../execution/refactoring/checkpoint.json)
2. `pnpm install --frozen-lockfile`, `pnpm check:generated-contracts`, `pnpm check:boundaries`를 실행합니다. 승인된 임시 PostgreSQL과 고정 브라우저 런타임을 준비한 뒤 `node tools/database/ci-run.mjs pnpm check:ci`를 실행합니다. [운영 가이드](../public/runbook.md#임시-ci-db)
3. 같은 후보에서 Docker 빌드와 `node tools/database/ci-run.mjs pnpm container:smoke`를 순서대로 실행합니다. `pnpm test:visual -- --verify-review`는 해당 검토 인덱스와 동일 최신 캡처를 사용합니다.
