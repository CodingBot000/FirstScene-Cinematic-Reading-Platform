# PROGRESS

- 제품 상태: **IN_PROGRESS**
- 제품 작업 완료: **50 / 54**
- local gate: 50 / 51; public gate: 0 / 3
- 현재: 없음
- 다음 실행 가능:
- 실제 제품 QA·생성 이미지·DB·배포의 완료는 각 작업 증거로만 확인한다.

| Task | 상태 |
|---|---|
| P00-T01 환경·기존 변경·이미지 기능 확인 | DONE |
| P00-T02 워크스페이스와 재현 가능한 툴체인 | DONE |
| P01-T01 UX와 레이아웃 결정 기록 | DONE |
| P01-T02 토큰·타이포그래피 생성기 | DONE |
| P01-T03 공유 컴포넌트와 UI Lab | DONE |
| P02-T01 Story 계약과 Markdown 컴파일러 | DONE |
| P02-T02 두 원고 의미·연출 교정 | DONE |
| P02-T03 이미지 queue·import·최적화 도구 | DONE |
| P02-T04 GPT Image 2 원본 생성과 검수 | DONE |
| P02-T05 반응형 에셋 파생·최적화·연결 | DONE |
| P03-T01 공개 탐색·소개·본문 SSR | DONE |
| P03-T02 순수 Reader Core | DONE |
| P03-T03 시네마틱 렌더러와 텍스트 효과 | DONE |
| P03-T04 설정·모드·위치 복원 | DONE |
| P03-T05 탐색 검색과 필터 영역 축소 | DONE |
| P04-T01 로컬 PostgreSQL·migration·역할 | DONE |
| P04-T02 익명 세션·Origin·오류 계약 | DONE |
| P04-T03 진도·설정·북마크 API | DONE |
| P04-T04 삭제·피드백·정리·readiness | DONE |
| P05-T01 리더 저장·outbox·다중탭 | DONE |
| P05-T02 서재·작품/문장 북마크 | DONE |
| P05-T03 완독·피드백·설정/삭제 흐름 | DONE |
| P06-T01 모바일·키보드·reduced 최종 품질 | DONE |
| P06-T02 실제 이미지 통합·성능 최적화 | DONE |
| P06-T03 패키지 외부 소비·공유 화면 | DONE |
| P06-T04 보안·오류·악성 입력 검수 | BLOCKED_EXTERNAL |
| P07-T01 전체 자동 회귀와 결함 수집 | DONE |
| P07-T02 전 화면·12씬 실제 시각 검수 | DONE |
| P07-T03 결함 자동 보완·회귀 재검증 | DONE |
| P07-T04 읽기 위치 보존과 탐색·독서 UI 수정 | DONE |
| P07-T05 홈 예정작 대표 5편과 기존 장르 주소 | DONE |
| P08-T01 제품 README·사례 연구·운영 가이드 | DONE |
| P08-T02 제품 QA 증거·출시 조건 인계 | DONE |
| P09-T01 외부 배포 환경·권한·비용 확인 | BLOCKED_EXTERNAL |
| P09-T02 대상 DB·앱 실제 배포 | PENDING |
| P09-T03 공개 smoke·rollback·최종 인계 | PENDING |
| P12-T01 공용 텍스트 효과 7종과 두 작품 배치안 | DONE |
| P12-T02 두 오리지널의 텍스트 효과 7종 배치 | DONE |
| P12-T03 오리지널 삽화의 스크롤 연출 | DONE |
| P12-T04 오리지널 두 편의 스크롤 배경 효과 | DONE |
| P12-T05 데스크톱·모바일 오리지널 효과 대조 | DONE |
| P12-T06 텍스트 효과 재생 지속과 도달 전 숨김 | DONE |
| P12-T07 오리지널 스크롤 배경 가시성 조정 | DONE |
| P12-T08 읽기 도구와 사이트 메뉴의 아이콘 탐색 | DONE |
| P12-T09 빠른 스크롤에서도 효과 문단 도달 감지 | DONE |
| P12-T10 텍스트 효과 도달선을 화면 높이 60%로 변경 | DONE |
| P12-T11 원문을 유지하는 리더 역스크롤 효과 재생 | DONE |
| P12-T12 상단 탐색 아이콘 간격 축소 | DONE |
| P12-T13 읽기 위치 선택 모달과 공통 버튼 정렬 | DONE |
| P13-T01 홈 시네마틱 오프닝 | DONE |
| P13-T02 고전과 예정작 Three.js 책장 | DONE |
| P13-T03 오리지널 두 편의 리더 시각 연출 | DONE |
| P13-T04 리디자인 통합 회귀 및 최종 검수 | DONE |
| P13-T05 랜딩 상단 FirstScene 글자 애니메이션 | DONE |

## 아키텍처 리팩토링

공개 기준 `7525576`에서 시작한 아키텍처 변경의 진행과 검증은 RF 원장에서 관리합니다. 기존 출시 판정은 기존 원장을 따릅니다. [RF 진행](docs/refactoring/PROGRESS.md) · [검증용 PR](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/35)

## 홈 소개 문구 연출

`codex/editorial-reveal-once`의 `e16d77a`에서 첫 공개를 마친 문구를 역스크롤해도 읽을 수 있게 수정했습니다. 새로고침 후 다시 재생되는 흐름을 Chromium과 Linux WebKit에서 확인했습니다.

## 홈 탐색과 안내 문구 정리

`codex/remove-home-skip-link`의 `36da78f`에서 홈 구역과 링크 표기를 정리하고, 장르 탭의 부드러운 이동과 안내 문구를 반영했습니다. Chromium과 Linux WebKit 관련 검사 각 23건을 통과했습니다.

## 홈 예정작 마무리 블록 제거

`codex/remove-home-outro`의 `a03ca45`에서 홈 마지막 안내 문구와 되돌아가기 링크를 제거했습니다. Chromium과 WebKit에서 홈 검사 각 5건을 통과했습니다.

## 사이트 상단 메뉴 고정

`codex/sticky-site-header`의 `1702268`에서 스크롤할 때 사이트 상단 메뉴를 고정했습니다. 오리지널과 고전 본문 화면은 전용 도구막대를 표시합니다. Chromium 44건과 WebKit 41건을 통과했습니다.

## 탐색 검색과 필터 영역 축소

도입 문구와 검색 제목을 화면에서 제거했습니다. 공개 상태, 분위기, 장르 컬렉션의 선택지를 제목 오른쪽에 배치했습니다. 기능 커밋은 `a79380a`이며 Chromium과 Linux WebKit 관련 검사 각 29건을 통과했습니다. [검증 기록](WORK_LOG.md)

[PR #40](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/40)의 병합 커밋 `a713a22`가 Vercel 운영 도메인에 배포됐습니다. 운영 홈·탐색·리더에서 메뉴 고정과 본문 화면 예외를 확인했습니다.

## 탐색 집계 문구 정리

`codex/simplify-discovery-summary`의 `3b03315`에서 탐색 결과의 화면용 집계 문구를 제거했습니다. 스크린리더용 결과 수와 필터 사용을 Chromium과 WebKit에서 각 29건 검증했습니다.

## 공개 화면 문구와 예정작 모달 정리

`codex/remove-redundant-site-copy`의 `f488d7a`에서 요청한 설명 문구와 ‘이야기 탐색’ 링크를 제거하고 예정작 모달의 닫기 버튼을 오른쪽 아래에 배치했습니다. Chromium과 WebKit 테스트가 각 46건 통과했습니다.

`1c4e391`에서 최신 `main`의 탐색 검색·필터 배치와 공개 화면 변경을 통합했습니다. 통합 브라우저 테스트 92건을 통과했습니다. [탐색 배치 PR #41](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/41)

## 뷰어 북마크 툴팁과 이탈 저장

`codex/reader-exit-save`의 `d08ece2`에서 포인터 이동 시 북마크 툴팁이 닫히도록 수정했습니다. 진도는 읽는 동안 브라우저에 기록되고 뷰어를 나갈 때 서버에 전송됩니다. Chromium과 Linux WebKit에서 각각 35건의 읽기·저장 회귀를 확인했습니다. [검증](evidence/qa/reader-exit-save/index.json)

## 탐색 필터 전환 겹침 수정

공개 `99c6371`에서 세 필터의 기본값 복귀 중 카드가 검색창을 가리는 현상을 재현했습니다. 로컬 `be04581`의 관련 브라우저 검사 54건이 통과했습니다. 운영 배포를 마쳤고 공개 탐색의 기본값 복귀 36회와 1,765프레임에서 카드 겹침이 없었습니다. [운영 검증](evidence/deploy/discover-filter-card-motion.json) [검증 기록](evidence/qa/discover-filter-card-motion.json)

## UI·UX 수정 — 2026-12-02

본문 바로가기·읽기 위치, 탐색·검색, 홈 오프닝, 읽기 도구, 완독과 고전 안내를 소스 `9f092b3`에서 확인했습니다. 홈 예정작 변경은 보류했습니다. [검증 기록](evidence/qa/ux-remediation/index.json)

## 홈 예정작 대표작 배치 — 2026-12-02

홈에 장르별 1편씩 소개하고 전체 보기에서 34편을 열도록 연결했습니다. 기존 주소의 제목 노출과 키보드 초점을 포함해 Linux WebKit 전체 109건과 Chromium 대상 36건을 확인했습니다. [검증 기록](evidence/qa/home-upcoming/index.json)

## 모바일 홈 WebKit 장르 이동 기록

이전 홈의 Linux WebKit 장르 이동을 `63b5ee6`에서 보완했습니다. 해당 소스의 전체 CI 19개 그룹과 Docker 스모크 13건이 통과했습니다. PR #45에서 홈이 대표 예정작 목록으로 개편되면서 기존 장르 탭이 제거됐습니다. 통합 브랜치는 현재 홈과 기존 장르 주소를 보존합니다. [재현 및 검증](evidence/qa/home-webkit-scroll.json)

## 밝은 배경을 흰색으로 변경

`8f78a9f`에서 아이보리 계열의 밝은 배경을 흰색으로 변경했습니다. 데스크톱과 모바일의 화면을 확인했고 운영 반영은 대기 상태입니다. [검증 기록](evidence/qa/white-backgrounds.json)

## 모바일 검색과 읽기 기본 글자 크기

`5020b2f`에서 모바일 검색 글자와 리더 기본 크기를 조정했습니다. Chromium과 Linux WebKit 76건이 통과했습니다. 운영 반영은 대기 상태입니다. [검증 기록](evidence/qa/mobile-text-sizes.json)

## 모바일 버튼 안쪽 여백

`6025b73`에서 모바일 버튼 패딩을 데스크톱 값의 65%로 반올림해 적용했습니다. 브라우저 회귀 64건을 통과했습니다. 운영 반영은 대기 상태입니다. [검증 기록](evidence/qa/mobile-button-padding.json)

## 모바일 탐색 검색 간격

`6cbbc93`에서 검색 입력과 제출 버튼 사이를 640px 이하에서 8px로 조정했습니다. 브라우저 회귀 16건이 통과했습니다. [검증 기록](evidence/qa/mobile-search-gap.json)

읽기 동기화 상태 표시와 홈 제목을 `aee69fa`에서 수정했다. 격리 DB 기반 Chromium 검사 41건이 통과했고 운영 배포는 수행하지 않았다. 앞선 홈 소개 삭제는 별도 브랜치에 있다.

두 오리지널의 텍스트 효과를 각각 8곳으로 늘리고 30% 느리게 강화했다. 세션의 홈·리더 변경은 `codex/firstscene-session-integration`에서 통합했으며 통합 브라우저 검사 22건이 통과했다. 원격 반영은 아직 수행하지 않았다.

## 오리지널 삽화 연출 통합 — 2026-12-02

두 오리지널의 삽화 여덟 장을 텍스트 효과가 적용된 로컬 통합 브랜치에 합쳤다. 코드 `0f93988`에서 프로덕션 빌드와 브라우저 검사 46건이 통과했다. [통합 검증](evidence/qa/illustration-effects/integration.json)

## 원고별 스크롤 배경 — 2026-12-02

두 오리지널의 파문과 접힌 빛을 별도 배경 레이어에 적용했다. Chromium과 WebKit 각 26건 및 데스크톱·모바일 화면을 검증했다. [검증 기록](evidence/qa/reader-background-effects/index.json)

## 화면 크기별 오리지널 연출 — 2026-12-02

모바일의 순·역방향 삽화 전환과 장면별 무드 색을 보완했다. 작품당 네 삽화 효과와 일곱 텍스트 효과를 두 화면에서 확인했다. [검증 기록](evidence/qa/reader-effect-parity.json)
