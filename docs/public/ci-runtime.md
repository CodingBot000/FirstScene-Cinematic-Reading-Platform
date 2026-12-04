# GitHub Actions CI 실행 시간 검증

기존 성공 5건의 경과 시간 중앙값은 13분 31초이고 병렬 실행의 실측은 **11분 17초**입니다. 2분 14초 단축됐습니다(16.5%). 러너 실행 시간 합계는 13분 25초에서 17분 38초로 늘었습니다. [병렬 검증 실행](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46743275648) · [Job·Step 측정 및 검사 결과](../../evidence/ci/runtime-comparison.json)

| 병렬 Job | 실행 시간 |
|---|---:|
| `suites (core)` | 10분 30초 |
| `suites (rendering)` | 6분 49초 |
| `check` | 0분 19초 |

| 기존 `check` 주요 Step | 중앙값 |
|---|---:|
| Checkout / Node 준비 / pnpm 설치 | 3초 / 4초 / 3초 |
| 의존성 설치 | 6초 |
| Chromium 설치 및 실행 검사 | 11초 |
| 고정 WebKit 이미지 준비 | 41초 |
| 패키지 빌드 | 10초 |
| PostgreSQL 실행 / 준비 / 검증 | 8초 / 2초 / 1초 |
| 전체 검사 | 11분 10초 |
| 컨테이너 빌드 / 스모크 | 37초 / 4초 |
| 증거 업로드 | 1초 |

제품 소스가 같은 기존 성공 PR 실행은 14분 17초였습니다. 최신 기존 main 실행은 Lighthouse 탐색 예산 실패로 성공 시간 집계에서 제외했습니다. 병렬화 성공 측정은 1건입니다. [동일 제품 기준 PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46735547455) · [기존 main 실패](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/actions/runs/46738405942)

## 분석과 적용 기준

GitHub API의 Job·Step 시작과 종료 시각을 사용했습니다. 워크플로 경과 시간은 실행 생성부터 마지막 Job이 끝난 시점까지입니다. 러너 사용 시간은 각 Job의 실행 시간을 합산합니다. 성공 실행끼리 비교하고 실패·취소 실행은 별도로 집계했습니다.

- 기존 CI는 하나의 `check` Job에 설치, 19개 검사, 컨테이너 빌드와 스모크를 순차 배치했습니다. 최근 성공 5건의 Job 중앙값은 13분 25초, 워크플로 중앙값은 13분 31초입니다. `pnpm check:ci` Step의 중앙값 11분 10초가 가장 큰 구간입니다.
- 비교 기준 PR 실행 46735547455에서 완료 로그 간 시간을 읽으면 Chromium 약 2분 28초, Linux WebKit 약 2분 22초, 성능 약 3분 9초, 시각 약 1분 52초입니다. 합계는 약 9분 51초입니다.
- GitHub Actions 검증 워크플로는 하나입니다. PR과 main 실행은 각각 병합 후보와 실제 main 커밋을 검사합니다. Vercel은 별도 미리보기의 빌드·배포를 검증합니다. 트리거를 유지하고 같은 PR에서 후속 커밋이 들어올 때 이전 실행만 자동 취소했습니다.
- pnpm cross-run 캐시는 꺼져 있고 frozen install 중앙값은 6초입니다. 복원·저장 시간을 고려해 의존성 캐시는 이번 변경에 넣지 않았습니다. Next 빌드 캐시와 Docker 빌드 캐시도 실행 간 저장하지 않습니다. 패키지는 타입 검사, 실제 프로덕션 빌드, 외부 소비 검증에서 다시 빌드되며 성능 실행에는 전용 Storybook/에셋 준비가 포함됩니다. 산출물 캐시 재사용과 중복 빌드 제거는 별도 격리 및 측정이 필요합니다.
- Chromium과 WebKit은 이미 테스트 파일 묶음별로 격리 DB를 사용합니다. 추가 샤딩은 설치·서버 시작·리포트 병합을 늘리며 각 샤드의 정확한 실행 목록 검증이 필요합니다. 이번에는 성능·시각 검사만 별도 Job으로 분산해 브라우저 테스트 그룹과 러너 자원을 공유하지 않도록 했습니다.
- `ubuntu-24.04` 무료 표준 러너, 테스트 옵션, 예산, 헤드리스 브라우저 고정과 DB 격리를 유지합니다. 기존 `check` 이름은 두 그룹의 성공과 동일 커밋, 정확한 19개 검사 집합, 성능·시각 결과 및 컨테이너 스모크를 확인하는 Job에 사용합니다. 현재 main은 보호 정책과 필수 상태 검사 설정이 꺼져 있으며 원격 설정을 그대로 유지했습니다.


## 실행 검증

- 최종 `check`에서 전체 19개 검사, Chromium 118건, Linux WebKit 112건, Lighthouse 9회, 성능 브라우저 검사 4건, 컨테이너 스모크 13건을 확인했습니다.
- 이전 PR 실행 46741388696과 46741622879는 후속 커밋으로 취소됐습니다. 수동 측정은 PR 취소 그룹과 독립적으로 실행됐습니다.
- 첫 병렬 실험의 읽기 전용 작업 트리에 WebKit 결과 디렉터리가 없었습니다. 해당 조건을 로컬 Docker에서 재현하고 디렉터리를 준비한 뒤 같은 검사를 통과했습니다.
- 검증한 워크플로는 [PR #48](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/48)에 있습니다.
