# FirstScene 아키텍처 리팩토링 진행

기준 커밋 `7525576f64b4501fe73a4c8edcc9863417381538` · 작업 브랜치 `codex/firstscene-architecture-refactor`

| ID | 작업 | 상태 | 우선순위 | 수락 통과/전체 | 코드 | 결정 또는 남은 작업 |
|---|---|---|---|---:|---|---|
| RF-00 | 기준선과 구조 재조사 | DONE | P0 | 5/5 | `7525576`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 공개 main 동일 SHA, 자동 기준과 실제 구조 매핑 확보 |
| RF-01 | 삭제와 세대 전환 안전성 | DONE | P1 | 5/5 | `044ca0c`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 공유 세대·204·로컬 정리를 따로 확인 |
| RF-02 | 콘텐츠 카탈로그 도메인 경계 | DONE | P1 | 5/5 | `9406fb2`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 공통 작품 판별·정적 params와 검색 입력 분리 |
| RF-07 | 탐색 query 정책의 단일 원본 | DONE | P2 | 4/4 | `efc041c`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 반복 키 첫 값·NFC·필터 규칙을 두 진입점에서 공유 |
| RF-03 | Reading Sync 내부 책임 분리 | DONE | P1 | 6/6 | `54e94de`, `d68f45b`, `90317b5`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | ACK·스냅샷·backoff·feedback 판단과 effect 순서 분리 |
| RF-06 | 읽기 기록 공개 인터페이스 세분화 | DONE | P2 | 4/4 | `11213e9`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 화면별 조회·명령과 공용 수명주기 분리 |
| RF-05 | ReaderController 책임 분리 | DONE | P2 | 5/5 | `4171586`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 복원·설정 역할 분리와 기존 Reader/완독 동등성 |
| RF-04 | 효과별 Motion Policy | DONE | P2 | 4/4 | `06fdf22`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 기존 표면별 OS·앱·기기 조건을 재사용 |
| RF-08 | 디자인 시스템 계약 갱신 | DONE | P3 | 4/4 | `84d6b43`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 카드 합성·반응형 이미지·포커스 계약과 기존 export 확인 |
| RF-09 | 기능 경계 자동 검증 | DONE | P3 | 3/3 | `44b094a`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 실제 TS 경계로 순수 판단과 비공개 원문 경로 보호 |
| RF-99 | 최종 통합 검증 및 누락 감사 | IN_PROGRESS | P0 | 4/6 | `493e49a`, [PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35) | 최종 코드에서 전체 CI·컨테이너·시각 검수, 원장 감사, PR CI 및 최종 보고 |

다음 작업은 **RF-99**입니다. gh run view 46240963263에서 검증 완료를 확인하고 allowlisted 요약과 실제 tree를 대조한 뒤 보고서와 종료 감사를 커밋

[작업 기록](WORK_LOG.md) · [설계 결정](DECISIONS.md) · [구조 비교](ARCHITECTURE_BEFORE_AFTER.md) · [상태 원장](../../execution/refactoring/tasks.json) · [검증 매트릭스](../../execution/refactoring/verification-matrix.json) · [증거 색인](../../execution/refactoring/evidence-index.json)
