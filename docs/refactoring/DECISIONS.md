# FirstScene 리팩토링 설계 결정

- RF-00은 승인 계획 FS-RF-001 v1.0을 고정한다. 공개 main 기준으로 분리 체크아웃을 사용해 기존 작업 트리의 변경을 보존한다. 계획 원본은 저장소의 추적 제외 경로에 두고 공개 증거에는 계획 식별자와 SHA-256을 기록한다. 원시 로그와 테스트 데이터는 로컬 비공개 경로에 보존한다.
- 기존 아키텍처 계약은 [패키지 의존성](../../contracts/package-boundaries.json), [동기화 상태](../../contracts/reading-sync-state.md), [세션](../adr/0001-browser-session-and-csp.md), [동기화](../adr/0002-reading-state-synchronization.md), [삭제 세대](../adr/0003-deletion-generations.md), [완독](../adr/0004-explicit-completion.md)을 따른다.
- RF-01은 브라우저 공유 세대를 저장한 뒤에만 DELETE를 요청한다. 같은 탭에서 확인한 204는 현재 세대에 한해 정리 재시도에 사용한다. 새 탭은 저장된 마커만 확정하며, 기존 기록 계속 사용은 정확히 같은 세션이 인증될 때만 가능하다. 조정 레코드 포맷과 API는 기존 계약을 사용한다. [삭제 세대 ADR](../adr/0003-deletion-generations.md#rf-01-fail-closed-when-the-shared-marker-cannot-be-written)
- RF-02는 기존 원본별 검증과 렌더러를 유지하고, 공통 조회에는 판별 가능한 메타데이터만 사용한다. 전역 ID 중복은 검증 실패다. 카드 UI를 통합하는 대신 타입별 표현을 유지한다. 추천에 쓰는 다른 오리지널이 없으면 다음 작품 영역을 그리지 않는다. [카탈로그 구조](ARCHITECTURE_BEFORE_AFTER.md#카탈로그와-라우팅)
- RF-07은 GET 쿼리 키가 중복되면 브라우저의 URLSearchParams와 동일하게 첫 번째 값을 채택한다. 빈 첫 값도 그대로 정규화한다. 서버와 초기 렌더, history 전이는 같은 정규화 함수를 사용한다. URL 갱신 시점과 입력 복구는 브라우저 hook에 둔다.
- RF-03은 정합성 판단과 backoff를 각각 순수 함수로 옮기고 effect 순서를 단일 store에 둔다. 명확한 HTTP 409와 REVISION_CONFLICT가 함께 도착했을 때만 기존 한 번의 재조립을 허용한다. 별도 세션·피드백 store는 네트워크 잠금, 세대 및 재시도 상태를 나눠 가지게 되므로 도입하지 않는다. [읽기 저장 구조](ARCHITECTURE_BEFORE_AFTER.md#읽기-저장-변경-권한)
- RF-06은 화면별 실제 조회 및 명령으로 노출을 좁힌다. 고전 링크는 읽기 상태를 독자적으로 저장하거나 원격 행을 구독하지 않는다. 캐시 없는 활성 쿠키에서 설정을 복원해야 하므로 하이드레이션 수명주기는 공유한다. [화면별 계약](ARCHITECTURE_BEFORE_AFTER.md#화면에서-요청할-수-있는-변경)
- RF-05는 앱의 위치 복원 조정과 공통 설정 대화상자만 분리한다. 목차의 해시와 focus 순서를 화면에서 유지하고 기하 계산은 기존 리더 패키지를 사용한다. 완독 위치는 버튼 실행 시에 Core의 실제 마지막 문장과 순번에서 계산한다. [리더 화면 구조](ARCHITECTURE_BEFORE_AFTER.md#리더-화면과-독서-위치)
- RF-04는 독서 시작과 도장의 앱 설정 판단 및 홈 두 어댑터의 공통 뷰포트·OS 조건을 공유한다. 탐색·홈에서는 기존 OS/기기 조건을 사용한다. ViewTransition CSS 대체, reader 패키지의 움직임·숨김 판단, WebGL2 및 GSAP 수명은 각 구현에 둔다. [효과별 기준](ARCHITECTURE_BEFORE_AFTER.md#모션-허용과-실행)
- RF-08은 공유 UI의 현재 조합 옵션과 진입점을 문서에 반영한다. UI Lab에서 표준 링크 어댑터와 장식 래퍼를 실행하고, 독립 소비에서는 현재 그룹별 경로와 기존 경로가 같은 컴포넌트를 제공하는지 확인한다. [공유 UI 계약](../02_DESIGN_SYSTEM.md#4-공유-ui-공개-계약)
- RF-09는 기존 검사기를 확장해 실제 순수 모듈 파일과 허용 데이터·타입의 목록을 보호한다. I/O가 있는 전송 모듈은 store에서만 런타임 사용하며 정책에는 오류 필드를 전달한다. 제약 범위를 앱 전체나 모든 TypeScript 파일로 확대하지 않는다. [자동 경계](ARCHITECTURE_BEFORE_AFTER.md#자동-경계-검사)
