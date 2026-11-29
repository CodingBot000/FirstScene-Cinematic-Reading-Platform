# FirstScene 리팩토링 설계 결정

- RF-00은 승인 계획 FS-RF-001 v1.0을 고정한다. 공개 main 기준으로 분리 체크아웃을 사용해 기존 작업 트리의 변경을 보존한다. 계획 원본은 저장소의 추적 제외 경로에 두고 공개 증거에는 계획 식별자와 SHA-256을 기록한다. 원시 로그와 테스트 데이터는 로컬 비공개 경로에 보존한다.
- 기존 아키텍처 계약은 [패키지 의존성](../../contracts/package-boundaries.json), [동기화 상태](../../contracts/reading-sync-state.md), [세션](../adr/0001-browser-session-and-csp.md), [동기화](../adr/0002-reading-state-synchronization.md), [삭제 세대](../adr/0003-deletion-generations.md), [완독](../adr/0004-explicit-completion.md)을 따른다.
