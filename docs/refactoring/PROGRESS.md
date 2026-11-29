# FirstScene 아키텍처 리팩토링 진행

기준 커밋 `7525576f64b4501fe73a4c8edcc9863417381538` · 작업 브랜치 `codex/firstscene-architecture-refactor`

| ID | 작업 | 상태 | 우선순위 | 수락 통과/전체 | 코드 | 결정 또는 남은 작업 |
|---|---|---|---|---:|---|---|
| RF-00 | 기준선과 구조 재조사 | DONE | P0 | 5/5 | `7525576` | 공개 main 동일 SHA, 자동 기준과 실제 구조 매핑 확보 |
| RF-01 | 삭제와 세대 전환 안전성 | DONE | P1 | 5/5 | `044ca0c` | 공유 세대·204·로컬 정리를 따로 확인 |
| RF-02 | 콘텐츠 카탈로그 도메인 경계 | DONE | P1 | 5/5 | `9406fb2` | 공통 작품 판별·정적 params와 검색 입력 분리 |
| RF-07 | 탐색 query 정책의 단일 원본 | DONE | P2 | 4/4 | `efc041c` | 반복 키 첫 값·NFC·필터 규칙을 두 진입점에서 공유 |
| RF-03 | Reading Sync 내부 책임 분리 | IN_PROGRESS | P1 | 4/6 | `54e94de`, `d68f45b` | store의 ACK·CAS·snapshot·retry 경로와 lock/fence 소유권을 표로 고정 |
| RF-06 | 읽기 기록 공개 인터페이스 세분화 | PENDING | P2 | 0/4 | — | 화면별 구독·명령 inventory 후 단일 store의 권한과 수명주기를 보존하며 facade 정리 |
| RF-05 | ReaderController 책임 분리 | PENDING | P2 | 0/5 | — | viewport·앵커 복원과 dialog focus의 변경 전 동작을 검증하고 필요한 책임만 추출 |
| RF-04 | 효과별 Motion Policy | PENDING | P2 | 0/4 | — | 각 효과의 OS·사용자 설정·장치 gate와 실행/해제 책임 비교 |
| RF-08 | 디자인 시스템 계약 갱신 | PENDING | P3 | 0/4 | — | 실제 공개 export·props, UI Lab과 외부 tarball 소비 계약 대조 |
| RF-09 | 기능 경계 자동 검증 | PENDING | P3 | 0/3 | — | 실제 import/pure 정책을 검사기에서 고정하고 실패·원복 fixture 확인 |
| RF-99 | 최종 통합 검증 및 누락 감사 | PENDING | P0 | 0/6 | — | 최종 코드에서 전체 CI·컨테이너·시각 검수, 원장 감사, PR CI 및 최종 보고 |

다음 작업은 **RF-03**입니다. rf03-integration 실행 결과에서 ACK·DB receipt·세대·피드백과 브라우저 재실행 확인

[작업 기록](WORK_LOG.md) · [설계 결정](DECISIONS.md) · [구조 비교](ARCHITECTURE_BEFORE_AFTER.md) · [상태 원장](../../execution/refactoring/tasks.json) · [검증 매트릭스](../../execution/refactoring/verification-matrix.json) · [증거 색인](../../execution/refactoring/evidence-index.json)
