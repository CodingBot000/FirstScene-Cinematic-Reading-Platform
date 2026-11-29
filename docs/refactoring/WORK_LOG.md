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
