# FirstScene 공개 검수 인계

개발·제품 QA는 30/34까지 진행됐습니다. 원격 Actions의 정확한 실행 결과를 확인하고 제품 QA 및 출시 상태와 별도로 기록합니다. [진행 검수](REVIEW.md) · [공개 증거 요약](evidence/qa/public-product-qa-20261118.json)

관리형 감사와 공급자 접근은 차단 상태를 유지합니다. [작업 원장](execution/tasks.json)

## 홈 소개 문구 연출

`codex/editorial-reveal-once`의 기능 커밋은 `e16d77a`입니다. 역스크롤과 새로고침을 포함한 로컬 검증 결과는 [작업 기록](WORK_LOG.md)에 있습니다.

## 홈 탐색과 안내 문구 정리

`codex/remove-home-skip-link`의 기능 커밋은 `36da78f`입니다. 홈, 장르 이동, 안내 페이지와 리더의 로컬 검증 결과는 [작업 기록](WORK_LOG.md)에 있습니다.

## 홈 예정작 마무리 블록 제거

`codex/remove-home-outro`의 기능 커밋은 `a03ca45`입니다. 마지막 장르 탭과 푸터까지 이동하는 흐름의 로컬 검증을 마쳤습니다. [작업 기록](WORK_LOG.md)

## 사이트 상단 메뉴 고정

`codex/sticky-site-header`의 기능 커밋은 `1702268`입니다. 공통 메뉴, 홈의 고정 프롤로그와 장르 탭, 오리지널·고전 읽기 화면을 검증했습니다. [작업 기록](WORK_LOG.md)

## 탐색 검색과 필터 영역 축소

기능 커밋은 `a79380a`입니다. 로컬 production build에서 검색, 세 필터, 초기화, 키보드와 스크립트 없는 검색을 검증했습니다. [작업 기록](WORK_LOG.md)

사이트 상단 메뉴와 홈 마무리 블록 삭제는 [PR #40](https://github.com/CodingBot000/FirstScene-Cinematic-Reading-Platform/pull/40)에서 `main`의 `a713a22`로 병합했고 운영 스모크를 확인했습니다.

## 탐색 집계 문구 정리

운영 기준 `a713a22`에서 분기한 `codex/simplify-discovery-summary`의 기능 커밋은 `3b03315`입니다. 화면 집계 문구 삭제와 검색 필터 동작을 로컬에서 검증했고, 설명 문구 후보를 운영 화면에서 확인했습니다. [작업 기록](WORK_LOG.md)

## 공개 화면 문구와 예정작 모달 정리

탐색 집계 정리 커밋을 포함한 `1594df0`을 기준으로 만든 `codex/remove-redundant-site-copy`의 기능 커밋은 `f488d7a`입니다. 문구 삭제, 장르 탭, 예정작 모달 닫기와 읽을 수 있는 작품으로 이동하는 흐름을 로컬에서 확인했습니다. [작업 기록](WORK_LOG.md)

공개 `main`의 `94da661`을 `1c4e391`에서 통합했습니다. 통합 검증 결과는 작업 기록에서 확인할 수 있습니다. [작업 기록](WORK_LOG.md)

## 뷰어 북마크 툴팁과 이탈 저장

`codex/reader-exit-save`의 기능 커밋은 `d08ece258107faca16329b8c235f621fe2d77b08`입니다. 문단 체크포인트와 이탈 시 진도 전송은 [동기화 결정 기록](docs/adr/0002-reading-state-synchronization.md)에 있습니다. 브라우저·DB 검증은 [검증 기록](evidence/qa/reader-exit-save/index.json)에 보존했습니다. 공개 배포는 대기 상태입니다.

## 탐색 필터 전환 겹침 수정

공개 `99c6371` 기준의 `codex/discover-filter-card-motion` 기능 커밋은 `be04581f27615ff4d9e6a1ced37e1615cd911030`입니다. Chromium과 WebKit에서 운영 재현 및 로컬 수정을 확인했습니다. 원격 푸시 전에 운영 배포와 공개 탐색 기본값 복귀 36회를 확인했습니다. [운영 검증](evidence/deploy/discover-filter-card-motion.json) [검증 기록](evidence/qa/discover-filter-card-motion.json)

## UI·UX 수정 검증 — 2026-12-02

구현 소스 `9f092b3`에서 본문 바로가기와 재진입, 탐색·검색, 홈 오프닝, 읽기 도구, 완독·고전 안내를 검증했습니다. Chromium 113건, PostgreSQL 24건, API 25건, 시각 테스트 16건이 통과했습니다. [검증 결과](evidence/qa/ux-remediation/index.json)

당시 홈 예정작의 구성은 보류했습니다. Linux WebKit 전체 107건 중 106건이 통과했습니다. 390px 홈의 예정작 장르 앵커 좌표 검사 1건은 전체 실행에서 실패했고, 별도 반복에서는 기준과 수정본이 각 3건 통과했습니다. 이후 예정작 변경 시 이 실패의 trace를 기준으로 먼저 재현합니다.

## 홈 예정작 대표작 배치 — 2026-12-02

사용자가 장르별 첫 작품 1편씩 총 5편과 전체 34편 탐색 연결을 승인했습니다. 제품 소스는 `2574a75`입니다. 홈 다섯 장르 주소는 각 대표작 제목을 가리킵니다. Linux WebKit 전체 109건이 통과했습니다. Linux WebKit 390×844에서 제목이 헤더 아래에 보이고 제목에서 장르 탐색 링크로 키보드 초점이 이어지는 것을 확인했습니다. [검증 기록](evidence/qa/home-upcoming/index.json)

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

## 설정 옵션 중앙 정렬

설정 소개 문구 삭제와 공통 읽기 옵션 중앙 정렬은 `be8d797`에 있다. 1440px·390px·320px 설정 화면과 리더 설정의 회귀를 확인했다. 운영 배포는 후속 단계다.

`codex/hide-reader-sync-status`의 제품 커밋은 `aee69fa`다. 공개 main `0231516` 기준이며 운영에는 반영되지 않았다. 기존 홈 소개 삭제 브랜치 `codex/remove-redundant-home-intro`와 별도이므로 통합 시 두 변경을 모두 보존한다.

`codex/firstscene-session-integration`의 통합 제품 코드는 `bf8c292`다. 공개 main `0231516`에서 시작해 이 세션의 홈 소개 삭제, 읽기 상태 숨김, 홈 제목, 텍스트 효과 변경을 포함한다. 통합 빌드와 Chromium 22건, 효과 변경 단위 191건 및 격리 DB 4건을 확인했다. PR·원격 CI·main 병합·운영 배포는 아직 하지 않았다. 기존 GitHub Actions는 PR과 main push를 각각 검사한다.

`codex/firstscene-session-integration`의 `711cbc0`에 공용 효과 7종과 [두 작품 배치안](docs/story-text-effects-plan.md)을 추가했다. UI Lab과 두 브라우저에서 재생을 확인했다. 원고에 배치안을 적용할 때는 문단을 유지하고 컴파일 산출물 및 진도 해시 호환을 함께 갱신한다. 원격 PR과 병합은 전 단계 상태를 유지한다.

`codex/firstscene-session-integration`의 `2ed2029`에 두 소설의 7종·16문단 효과 배치를 반영했다. [적용 위치](docs/story-text-effects-plan.md)와 [컴파일 해시](evidence/content/compiler.json)를 참고한다. 빌드, 단위 193건, 격리 DB 26건, Chromium·WebKit 관련 26건을 확인했다. 로컬 통합 상태이며 원격 CI와 병합은 아직 수행하지 않았다.

## 오리지널 삽화 연출 통합 — 2026-12-02

`codex/firstscene-session-integration`의 삽화 연출 통합 코드 커밋은 `0f93988`다. 두 작품과 일반 읽기·효과 줄이기, 텍스트 7종과 기존 그림 전환을 로컬에서 확인했다. 공개 배포는 대기 상태다. [통합 검증](evidence/qa/illustration-effects/integration.json)

## 원고별 스크롤 배경 — 2026-12-02

제품 커밋 `30273d2`에 배경 모듈과 두 오리지널 설정을 추가했다. 배경·삽화·텍스트·장면 전환·접근성 브라우저 검사 Chromium과 WebKit 각 26건 및 1440px·390px 검증 화면은 [검증 기록](evidence/qa/reader-background-effects/index.json)에 있다. 로컬 통합 브랜치에 기록했다.

## 화면 크기별 오리지널 연출 — 2026-12-02

효과 대조 수정 소스는 `cafe132`다. 검증 기록의 두 화면, 순·역방향 및 목차 시나리오를 기준으로 통합 브랜치의 PR과 운영 배포를 확인한다. [검증 기록](evidence/qa/reader-effect-parity.json)

`codex/reader-navigation-icons`의 `75dc042`에 홈·탐색·내 서재·설정 아이콘과 읽기 이탈 저장을 적용했다. 공개 main `ed46613` 기준이다. 브라우저 71건을 통과했다. 사용자 요청에 따라 하나의 PR로 합쳐 기존 Vercel main 연동 배포를 확인한다.

`codex/reader-text-effect-arrival`의 `c2d021f`는 공개 main `2b2be66` 기준 도달 전 숨김과 빠른 스크롤 때 화면에 남은 효과 재생을 포함한다. Chromium·WebKit 64건을 확인했다. 로컬 검증 커밋 상태다.


`codex/reader-text-effect-scroll`의 `d4c71a7`은 공개 main `ed46613` 기준 텍스트 재생 지속·도달 전 숨김 변경이다. 단위 193건과 Chromium·WebKit 관련 검사 46건을 통과했다. 현재 로컬 커밋 상태다.

`codex/reader-text-effect-scroll`의 `924d87c`에서 두 오리지널의 스크롤 배경 표시 불투명도를 1.3배로 조정했다. 동일 진행 위치의 데스크톱·모바일 비교와 브라우저 회귀 6건을 확인했다.

`codex/reader-text-effect-trigger`의 `e8f939b`에서 글자 효과만 화면 상단 60%로 조정했다. 생산 빌드와 Chromium·WebKit 54건을 확인했다. 로컬 커밋 상태다.

`codex/reader-replay-visible-text`의 `33856ff`에 이미 읽은 문단의 역스크롤 재생과 원문 가시성을 반영했다. 최신 main `04e0e4f` 기준이다. 브라우저 회귀 70건과 마지막 변경 후 대상 4건을 확인했다. 로컬 커밋 상태다.

`codex/compact-header-icons`의 `e03180b`에 사이트·리더 우측 아이콘 간격을 반영했다. 브라우저 검사 20건을 확인했다. 로컬 커밋 상태다.

읽기 재개 확인·공통 버튼 정렬과 아이콘 간격을 `codex/compact-header-icons`의 PR #56에서 통합한다. `15a3699`에서 로컬 재개 및 저장 검증을 마쳤다.

## 인터랙티브 리디자인

홈 오프닝의 종이 접힘과 사선 전환, 읽기 링크 겹침 수정을 검증했다. Chromium과 WebKit 각각 17건 및 데스크톱·390px 화면을 확인했다. 다음 작업은 P13-T02의 Three.js 책장이다. [검증 결과](evidence/qa/interactive-redesign/opening.json)

고전·예정작 Three.js 책장을 데스크톱과 390px에서 확인했다. Chromium·WebKit 각 11건에 책장과 홈 링크, 효과 줄이기, 컨텍스트 유실 대체 화면을 포함했다. 모바일 실기기 성능 측정은 남아 있다. 다음 작업은 P13-T03이다. [검증 결과](evidence/qa/interactive-redesign/bookshelves.json)

두 오리지널의 지정 문단에 종이 접힘, 빛의 창, 수위선, 파문 효과를 적용했다. Chromium·Linux WebKit 각 15건으로 모션·일반 읽기, 장면 효과, 북마크와 이탈 저장을 확인했다. 다음 작업은 P13-T04 통합 회귀다. [검증 결과](evidence/qa/interactive-redesign/reader.json)

리디자인 P13 네 작업의 로컬 구현과 검증을 완료했다. 최종 기능 검사 17그룹과 동일 소스의 성능·시각 검사 2그룹이 통과했다. 공개 배포와 물리 모바일 기기 계측은 별도다. [통합 증거](evidence/qa/interactive-redesign/index.json)

홈 오프닝을 화면 전체를 덮는 다섯 면 전환으로 수정했다. Chromium과 WebKit 각각 11개 홈 회귀 검사, 1440px와 390px 첫 장면 및 스크롤 복귀를 확인했다. [검증 결과](evidence/qa/interactive-redesign/paper/index.json)

첫 장면의 우체국 이미지와 작품 문구를 FirstScene 소개로 바꾸고 작품 직접 읽기는 오리지널 목록에 배치했다. 로컬 3100에서 데스크톱·390px를 확인했고 Chromium·WebKit 홈 검사 각 17건이 통과했다. [검증 결과](evidence/qa/interactive-redesign/brand/index.json)

사용자 요청에 따라 홈 오프닝을 리디자인 이전 우체국·역 순서로 복원했다. Chromium·WebKit 각 20건을 통과했다. [복원 검증](evidence/qa/interactive-redesign/restored/index.json)

상단 FirstScene 로고의 첫 진입과 60초 반복 모션은 `2ac39f2`에 적용했다. 우체국·역 오프닝을 복원한 커밋 위에서 Chromium과 WebKit 각 18건을 확인했다. [검증 결과](evidence/qa/interactive-redesign/wordmark.json)

3D 책장만 확대했다. 1440px와 390px에서 책장의 가로 너비 82.5~92%를 채우고, 오른쪽에서 왼쪽으로 들어오는 프레임을 확인했다. 로컬 미리보기는 복원한 홈 기준에 책장 수정만 적용했다. Chromium·WebKit 각 10건을 통과했다. [검증 결과](evidence/qa/interactive-redesign/shelf-motion/index.json)

상단 로고 반복 간격은 사용자 요청에 따라 임시로 5초다. [검증 기록](evidence/qa/interactive-redesign/wordmark-5s.json)

5초마다 상단 로고가 왼쪽부터 움직이며 앞 글자가 복귀 거리의 80%에 도달하면 다음 글자가 시작한다. [검증 결과](evidence/qa/interactive-redesign/wordmark-sequence.json)

상단 로고에서 다음 글자는 앞 글자가 복귀 거리의 60%에 도달하면 시작한다. [검증 결과](evidence/qa/interactive-redesign/wordmark-return-60.json)

상단 로고 반복 간격은 30초다. [검증 결과](evidence/qa/interactive-redesign/wordmark-30s.json)

책등에 위에서 아래로 읽는 제목과 하단의 가로 저자명을 표시했다. 책장 배경은 임시로 투명하게 두었다. 1440px·390px에서 책등에 삽화가 그려지지 않는 점을 확인했고 Chromium·WebKit 각 12건이 통과했다. [검증 결과](evidence/qa/interactive-redesign/shelf-spine/index.json)

투명한 3D 책장에 책 아래 접촉 그림자를 더하고 고전·예정작의 홈 중복 2D 목록을 임시로 접었다. 키보드 초점, 장르 주소 직접 진입과 3D 대체 표시를 검증했다. [검증 결과](evidence/qa/interactive-redesign/shelf-contact/index.json)

책장 입장 슬라이드를 제거하고 선택 전진 거리는 50%, 책 두께는 80%로 줄였다. 앞표지 가로·세로와 카메라 구도를 유지했으며 Chromium·WebKit 각 12건을 통과했다. [검증 결과](evidence/qa/interactive-redesign/shelf-static/index.json)

마우스 호버로 늘어나는 배율만 절반으로 줄였다. 1440px에서 첫 책은 기본 배율 1에서 선택 배율 1.06으로 움직였다. 기본 크기·두께와 모바일 탭 확대는 유지했다. [검증 결과](evidence/qa/interactive-redesign/shelf-hover-scale/index.json)

## 3D 책장 확대 시 위아래 잘림 수정

코드 커밋은 `5958d7c`입니다. Chromium과 WebKit에서 화면 폭 1440px·1024px의 호버, 390px·320px의 터치 에뮬레이션으로 두 책장의 9권을 모두 확인했습니다. 책 열기와 랜딩 회귀 검사 24건을 통과했습니다. [검증 기록](evidence/qa/interactive-redesign/shelf-vertical-fit/index.json)

## 책장에서 뒤로 돌아올 때 중복 카드 제거

`0c55afd`에서 고전·예정작 2D 카드 그리드를 주석 처리하고, 책장 내부에 키보드와 WebGL 미지원 환경을 위한 작품 링크를 유지했다. Chromium과 WebKit의 회귀 검사 24건을 통과했다. [복귀 화면 검증 기록](evidence/qa/interactive-redesign/shelf-back-navigation/index.json)

## 3D 책 선택 시 표지 열림

`315ceaf`에서 책을 선택하면 책장 앞쪽으로 이동해 책등을 축으로 표지가 열린 다음 기존 주소로 이동한다. 데스크톱 클릭, 390px 터치 에뮬레이션, 뒤로가기와 정적 링크 경로를 Chromium과 WebKit에서 검증했다. [검증 기록](evidence/qa/interactive-redesign/shelf-book-opening/index.json)

## 책 선택 시 종이 넘김

`11a5761`에서 열린 3D 표지 안에 굽은 종이 여섯 장이 차례로 넘어가도록 구성했다. Chromium·WebKit 검사 24건과 로컬 브라우저에서 동백꽃의 종이 넘김 후 작품 소개 이동을 확인했다. [검증 기록](evidence/qa/interactive-redesign/shelf-paper-riffle/index.json)

## 모바일 상단 메뉴 아이콘 간격

`2e64525`에서 640px 이하의 시각적 간격을 24px에서 12px로 줄였다. 44px 터치 영역을 유지했고 Chromium·WebKit 모바일 회귀 검사 20건을 통과했다.

## 3D 책에서 작품 화면으로 이어지는 페이드

`cab0abb`에서 마지막 장부터 아이보리색 페이드를 시작하고 도착 화면을 180ms에 걸쳐 드러나게 했다. Chromium과 WebKit의 회귀 검사 24건을 통과했다.

## 선택한 3D 책을 현재 화면 중앙에서 열기

선택한 책이 현재 뷰포트 중앙에 도착한 뒤 표지와 종이를 움직이고, 뷰포트 크기가 바뀌면 펼친 지면 크기를 조정한다. Chromium과 WebKit에서 모바일 터치, 낮은 창, 애니메이션 중 두 차례 리사이즈를 확인했다. [검증 기록](evidence/qa/interactive-redesign/shelf-centered-opening/index.json)
