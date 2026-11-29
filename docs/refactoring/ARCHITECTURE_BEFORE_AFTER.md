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

## 카탈로그와 라우팅

| 유형 | 메타데이터 원본과 카탈로그 입력 | 원문·표지 | 제공 기능 |
|---|---|---|---|
| 오리지널 2편 | 검증된 Story에서 ID·제목·요약·장르·태그·표지 ID를 투영 | 컴파일 원고와 기존 반응형 매니페스트 | 소개 및 읽기, 전환·본문 연출, 기록·북마크·완독 |
| 고전 20편 | 고전 원장에서 ID·제목·요약·저자만 투영 | 서버 전용 지연 로더, 출처 원장과 고전 표지 매니페스트 | 소개 및 일반 읽기, 설정 공유·읽기 시작 전환, 기존 주소 308 |
| 예정작 34편 | 콘셉트와 장르 컬렉션을 `preview`로 분류 | 기존 콘셉트 표지와 안내 | 안내 대화상자, 직접 소개·본문 접근은 404 |

`catalog.ts`의 서버 조합 → `catalog-model.ts`의 타입 및 ID 검사 → 공개 경로가 같은 resolver로 이어진다. 검색은 메타데이터를 받고, `story-card-props.ts`는 메타데이터와 화면용 표지를 UI props로 조합한다. 오리지널과 고전은 같은 정적 params를 사용한다. 고전 본문과 출처는 리더 쪽 서버 로더가 참조하며 탐색에 포함하지 않는다. 기존 서버 기록 허용 범위는 오리지널 ID로 유지된다. 경로·CTA 확인은 `public.spec.ts`, `public-domain-classics.spec.ts`, `discovery-catalog.spec.ts`에 있다.

## 읽기 저장 변경 권한

`createSyncStore`가 네트워크와 저장의 순서, 타이머, mutation queue, `epoch`와 `generation`을 관리한다. PostgreSQL은 확정 행과 원자적 영수증을, 로컬 캐시는 낙관적인 현재 앵커·설정을 소유한다. [정확한 필드와 상태 전이](../../contracts/reading-sync-state.md#store-owned-transitions)

- ACK → `reconciliation.ts`에서 범위·revision·operation ID 판단 → store가 현재 큐와 병합 및 저장 → 세대 확인 후 상태 전달. 북마크 영수증 뒤에는 최신 GET을 수행한다.
- 확정 409는 같은 요청의 리비전을 재조회하고 최대 한 번 다시 조립한다. 다른 응답이나 전송 유실은 기존 operation ID와 본문을 사용한다. 대기 계산과 응답 분류는 `retry-policy.ts`에 있다. 타이머·offline·수락 상태는 store가 관리한다.
- 삭제 → 저장 잠금에서 공유 마커와 큐 준비 → 네트워크 잠금에서 204 및 로컬 정리. 쓰기가 두 잠금을 모두 필요로 하면 네트워크 → 저장 순서다. 세대가 바뀐 뒤에는 이전 ACK·쿠키·pagehide 작업이 새 세션의 기록을 소유할 수 없다.
- 피드백은 동일 세대의 명시 요청과 단일 flight를 유지한다. 전송과 제한 시각은 store 소유다. 요청 결과를 모르면 화면에서 동일한 요청으로 다시 시도한다.

### 화면에서 요청할 수 있는 변경

| 화면 | 조회와 명령 |
|---|---|
| 오리지널 리더 | 이 작품의 초기 위치, 설정, 동기화 및 북마크 표시. 앵커, 설정, 완독, 문장 저장·해제, 재시도와 피드백 요청 |
| 고전 리더 | 설정과 저장 일시 중단 상태, 설정 변경 |
| 고전 읽기 시작 링크 | 로컬 설정에서 계산한 모션 허용 여부. 읽기 수명주기의 인증된 설정 조회는 유지 |
| 오리지널 작품 소개 | 이 작품의 임시/서버 위치 유무와 작품 저장 여부, 작품 저장·해제 |
| 내 서재 | 읽은 위치, 저장 항목, 상태 표시. 저장 해제와 재시도 |
| 설정 | 설정과 삭제 복구 여부. 설정, 저장 재시도, 삭제 및 기존 epoch 재개 |
| 완독·피드백 컴포넌트 | 전달받은 읽기 전용 표시와 상위의 제한 명령 |

각 호출은 `use-reading-records.ts`를 거치며 내부 store와 브라우저 lifecycle은 하나다. 고전 CTA는 원격 snapshot을 구독하지 않고 로컬의 boolean만 구독한다. 기존 세션에서 초기 설정을 받는 GET과 로컬 구독 정리는 보존한다. 다른 훅의 원격 snapshot은 그대로 구독하므로 이 구조 변경으로 렌더 또는 성능 개선 수치를 주장하지 않는다.

## 리더 화면과 독서 위치

`ReaderController`는 서술 문서, 표지 전환, 북마크, 대화상자와 읽기 기록의 연결을 담당한다. `use-reading-position.ts`는 입력과 해시가 초기 서버 복원보다 우선하도록 조정하고, 설정 전후 레이아웃 앵커·revision과 스크롤 이벤트 수명을 관리한다. 실제 위치 좌표와 스크롤 이동은 기존 Reader Core/React가 담당한다. 목차의 해시 갱신과 제목 포커스는 브라우저 이벤트 순서를 유지하기 위해 화면에 둔다. 오리지널과 고전은 설정 대화상자를 공유하며 오리지널에서만 모드·효과를 선택할 수 있다. 완독 앵커는 명시 버튼의 처리에서 기존 Core의 마지막 beat와 순번을 사용한다.

## 모션 허용과 실행

| 효과 | OS 및 앱 설정 | 추가 실행 조건 | 실행·정리와 대체 |
|---|---|---|---|
| 목록 → 소개 표지 이동 | OS 모션 감소는 CSS에서 즉시 적용. 앱 읽기 설정의 적용 대상은 아님 | 브라우저 ViewTransition 지원 | React와 브라우저, 표준 링크 및 CSS 대체 |
| 소개 → 읽기 시작 | 연출 모드이고 앱 효과가 허용될 때 전환을 요청. OS 모션 감소는 CSS 적용 | 기존 첫 읽기 링크의 조건 및 ViewTransition 지원 | 표지 어댑터가 이름과 전환을 연결. 포커스와 링크 이동 유지 |
| 장면 슬라이드·글자 강조 | 연출 모드에서만 적용. OS/app 감소 또는 숨김 상태에서는 효과 중단 | 장면이 바뀌거나 실제 효과 대상 문장, 뷰포트별 렌더 | Reader React의 레이어·동적 GSAP·cleanup 책임. 일반 DOM 텍스트 대체 |
| 완독 도장 | 명시 CTA가 접수되고 설정/OS가 허용하면 애니메이션 요청. 서버 확인 뒤 표시 | 서버 확정 기록, CSS에서 OS 조건 재평가 | 완료 컴포넌트와 CSS. 감소 설정에서도 정지 도장 |
| 탐색 Flip | OS 기본 효과에서만 적용. 앱 읽기 설정과 독립 | 900px 이상, 정밀 포인터, GSAP 사용 가능 | Flip hook이 변경·리사이즈·해제 시 복구. 정상 그리드 대체 |
| 홈 장면 연출 및 포털 | OS 감소 시 미실행. 앱 읽기 설정과 독립 | 1024×700 이상 정밀 포인터. 실제 WebGL2 지원과 포털의 보이는 상태는 어댑터가 검사 | GSAP/WebGL 지연 로딩. 각 renderer의 세대, 해제, GPU/context 관리. 화면 밖/숨김에서 포털 RAF 0, 정적 SSR 커버 대체 |

`motion-policy.ts`는 앱에서 중복된 기준과 미디어 질의를 소유한다. 렌더러는 기존 브라우저 효과를 독립적으로 실행·취소한다. 패키지 Reader의 표면별 설명은 [패키지 아키텍처](../public/architecture.md)에 연결한다. 제어 변경과 화면 상태는 `story-motion`, `creative-showcase`, `portal-lifecycle.chromium`, `renderer` 및 `completion` 브라우저 검사로 다룬다.

## 자동 경계 검사

`contracts/package-boundaries.json`이 순수 카탈로그·탐색·모션·동기화 판단 파일과 허용 입력을 선언한다. 같은 TypeScript resolver가 실제 모듈, alias, subpath, re-export 및 dynamic import를 해석한다. 순수 정책은 지정된 도메인 타입, 같은 순수 모듈, 메타데이터와 생성 검증 계약에 의존한다. 직접 fetch·브라우저 storage·DOM·타이머 및 내부 시간·난수 호출은 검사에서 실패한다. retry 정책은 전송 오류의 불변 필드만 받으며 HTTP 어댑터 인스턴스를 읽지 않는다. 기존 feature cycle과 reading-sync 내부 접근 검사는 계속 적용된다. 고전 원문과 에셋 매니페스트의 JSON 직접 참조도 클라이언트 경로에서 차단된다.

임시 fixture에서 허용되는 type-only alias와 메타데이터를 통과시켰다. UI 타입, 허용되지 않은 런타임 re-export, fetch 및 Date.now, 클라이언트의 간접 원문 dynamic import와 기존 서버·sync 내부 접근은 각 위반 메시지로 실패한다. [검사 코드](../../tools/check-boundaries.mjs) · [회귀 사례](../../tests/unit/package-boundaries.test.ts)
