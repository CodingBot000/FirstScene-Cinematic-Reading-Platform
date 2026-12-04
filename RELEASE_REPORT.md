# FirstScene — QA 및 릴리스 증거


## 아키텍처 리팩토링의 기준

공개 main `7525576`에서 기준 Actions 19개와 Docker smoke 13건을 확인했습니다. 이 커밋의 GitHub 상태에는 연결된 Vercel 빌드 성공이 있습니다. 이번 아키텍처 변경은 별도 작업 브랜치와 초안 PR에서 검증합니다. 제품의 과거 검증 및 출시 판정과 별도로 기록합니다. [기준 CI](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46173135189) · [리팩토링 검증](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35)

## PR #23 배포와 자동 검증 기록

2026-11-27에 표지·읽기 시작 전환과 오리지널 장면 슬라이드·완독 도장을 추가했습니다. PR #23의 자동 검사는 19개 그룹과 Docker smoke 13건을 통과했습니다. 같은 파일 트리를 가진 squash 병합 커밋 `e75db43`의 push 검사에서는 WebKit 82건 중 3건이 실패했고 Docker 빌드·smoke가 생략됐습니다. [PR CI](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/45994621453) · [main CI](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/45996711779)

해당 커밋은 기존 Vercel 운영 대상에 배포됐습니다. 당시 탐색에서 표지·첫 장면으로 들어가는 동작, 오리지널 장면 전환, 320px에서 JavaScript를 끈 고전 본문, DB readiness를 확인했습니다. 운영 백업·복구, 실기기·사람 평가, 관리형 감사에는 각각 별도 증거가 필요합니다. [FirstScene 운영](https://firstscene-one.vercel.app)

## PR #9의 역사적 기준선

**기준일:** 2026-11-22 (KST)  
**기능 소스:** `main` · squash merge `82a55454ca961874c9dbc33edd46d1d7063f87b3`  
**기능 PR:** [#9](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/9)

## 확인된 결과

| 구분 | 상태 | 근거 |
| --- | --- | --- |
| 기능 PR 병합 | 완료 | PR #9, 병합 커밋 `82a55454` |
| PR 검증 | 성공 | [기능 PR CI](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/44924209499) |
| `main` 검증 | 성공 | [병합 커밋 CI](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/44925526025) |
| 코드 리뷰 | Flip 화면 크기 변동 결함 수정, 회귀 테스트 추가 | 병합된 PR #9와 대응 테스트 |
| 제품 로컬 검증 | 기존 19개 검사 그룹, Docker smoke 13개 통과 기록 | 기능 PR CI의 검증 기록 |
| 실기기 UX/GPU | 미확인 | 자동 브라우저 검사와 별개 |
| 사람 대상 사용성 평가 | 0건 | 현장 실측·인터뷰 없음 |
| 관리형 보안 감사 | 미확정 | 기존 감사 ID 충돌 기록 |
| 운영 DB 백업/복원 | 미확인 | 실제 운영 환경 검증 필요 |
| 공개 프로덕션 배포 및 smoke | **완료 선언 불가** | 대상 프로젝트·권한·공개 URL·운영 검증 필요 |

## 기능 변경 범위

- 공개 가능한 완결 단편 2편과 공개 예정 34편을 탐색 화면에서 구분하고 공유 preview 표지/안내 계약을 적용
- 검색·필터 계산과 브라우저 URL 동기화 책임을 분리
- 데스크톱 조건부 WebGL2 Shader 포털과 GPU 자원 정리·fallback
- 선택적 GSAP Flip 카드 전환, 모션 감소/화면 크기 변화 복구
- UI 패키지 내부 구조 및 CSS의 영역별 분리, 기존 외부 import 호환성 유지
- 읽기 동기화의 읽기 전용 selector 분리, 변경·epoch·outbox/삭제 상태 소유권 유지

## 완료 기준과 제한

이 문서는 기능 PR 병합과 자동 검증을 재현 가능한 링크로 기록합니다. `LOCAL_PRODUCT_READY` 또는 `PUBLIC_RELEASE_READY`를 선언하지 않습니다. 제품 완료율 원장([PROGRESS.md](PROGRESS.md))의 별도 외부 차단 항목도 임의로 완료 처리하지 않습니다.

Vercel 접근/대상과 실제 운영 smoke가 검증되기 전에는 프로덕션 링크를 만들어 기재하거나 배포 성공으로 보고하지 않습니다. 배포가 수행되면 대상 커밋, 빌드/배포 ID, 공개 URL, health/작품/상태변경/rollback 검증 결과를 증거로 추가해야 합니다.

## FirstScene 인터랙티브 리디자인

2026-12-04 KST 기준 로컬 브랜치 `codex/interactive-redesign`에서 홈의 종이 접힘과 사선 전환, 고전 4편과 예정작 5편의 Three.js 책장, 오리지널 두 편의 네 문단 연출을 검증했다. WebGL2가 지원되고 효과 줄이기가 꺼진 모바일에서 책장이 기본으로 동작한다. 작품·장르 링크, 원문, 읽기 기록과 API는 기존 계약을 사용한다.

최종 소스의 기능 검사 17그룹이 통과했다. 같은 제품 소스 지문에서 성능과 시각 캡처 2그룹을 확인했다. Chromium 141건, Linux WebKit 135건, 단위 테스트 194건이 성공했다. 초기 Linux WebKit의 장면 전환 프레임 간헐 실패는 개편 이전 소스에서도 재현했고, 최종 실행에는 실패·스킵이 없었다. 에이전트 시각 검수는 320·390·1024·1440px에서 10/12였다. [검증 원장](evidence/qa/interactive-redesign/index.json) · [시각 검수](evidence/qa/interactive-redesign/visual-review.md)

이 변경의 실기기 확인과 사람 평가 결과는 미확인이다. 공개 환경 배포는 미실행 상태다.

## 상단 글자 애니메이션과 3D 책장 운영 배포

[PR #57](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/57)을 병합한 `4540fe9d3cc760b4d259a7d465ffa173fe07d008`이 Vercel 운영 배포 `dpl_xEkFhL1nKxM7p97FyHZJE4Ugq4Aq`에 반영됐다. 공개 별칭에서 홈, 준비 상태, 고전 작품 소개, 오리지널 리더가 HTTP 200을 반환했다. 홈 응답에서 상단 글자 애니메이션과 두 3D 책장 마크업을 확인했다. 운영 쓰기와 롤백은 이번 점검 범위에서 제외했다. [운영 사이트](https://firstscene-one.vercel.app)

GitHub 핵심 검사와 렌더링 시각 검사는 통과했다. GitHub 페이지 로딩 성능 검사는 두 차례 실패했다. 배포 소스 `bc63d71`의 로컬 Lighthouse 9회 측정과 브라우저 성능 검사 4건은 통과했다. 후속 책 잘림 수정 `5958d7c`의 검증 증거는 로컬 브랜치에 있다. [GitHub Actions](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/47328956289) · [책장 검증 기록](evidence/qa/interactive-redesign/shelf-vertical-fit/index.json)
