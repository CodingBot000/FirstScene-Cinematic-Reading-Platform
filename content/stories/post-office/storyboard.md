# 빛을 접어 보내는 우체국 — 씬 스토리보드

텍스트는 `story.md`가 기준이다. 아래는 이미지/연출 대응표다.

| Scene | 장면 | 기본 mood | 배경 | Portrait | 핵심 효과 |
|---|---|---|---|---|---|
| mail-s01 | 저녁의 접수창구 | calm | mail-bg-01 | 없음 | mail-s01-b04:reveal |
| mail-s02 | 접힌 저녁 | memory | mail-bg-02 | mail-portrait | mail-s02-b01:focus, mail-s02-b03:typewriter |
| mail-s03 | 사라진 주소 | tension | mail-bg-03 | 없음 | mail-s03-b02:sentence-reveal, mail-s03-b04:shake |
| mail-s04 | 받는 사람 | climax | mail-bg-04 | mail-portrait | mail-s04-b04:typewriter |
| mail-s05 | 새벽의 배달 | relief | mail-bg-05 | 없음 | mail-s05-b01:word-wave |
| mail-s06 | 도착한 빛 | calm | mail-bg-06 | 없음 | mail-s06-b04:emphasis (아침처럼) |

각 scene은 자연 스크롤로 이어진다. 뒤로 이동 시 mood는 현재 beat에서 재계산하고 이미 읽은 효과 문단으로 스크롤해 돌아오면 원문을 보이는 상태로 효과를 다시 재생한다. 이미지에 본문·대사를 생성하지 않는다.
