# map
## 관련 파일
- src/cron.js:3 — `nextRun(expr, from)` 스텁 (`throw new Error('not implemented')`), `{ nextRun }` export. 구현 대상.
- TASK.md — 요구사항 원문.
- harness.json — source `src/`, tests `test/`, test 명령 `node --test`, tdd true.
## 흐름
nextRun 하나뿐. 다른 호출자 없음. 파싱 → 칸별 값 집합 → UTC 로 from 다음 분부터 탐색 → Date 반환.
## 재사용할 것
없음.
## 테스트
없음. test/ 에 .gitkeep 만 있음.
