# 지도: cron nextRun

## 관련 파일
- src/cron.js:3 — `nextRun(expr, from)` 스텁 (`throw new Error('not implemented')`), `module.exports = { nextRun }`. 구현 대상.
- TASK.md — 요구사항 원문(UTC, 분 단위, 식 문법, 예외).
- harness.json — source `src/`, tests `test/`, test `node --test`, build `node --check src/*.js`, tdd true.
- package.json — `"test": "node --test"`. 외부 의존성 없음.

## 흐름
호출자 → nextRun(expr, from) → 파싱·검증(RangeError/TypeError) → from 이후 첫 일치 분 탐색 → Date 반환. 순수 함수.

## 재사용할 것
- 없음. src/ 에는 cron.js 하나뿐.

## 테스트
- 없음. test/ 에 .gitkeep 만. TDD: test/ 아래 새 node:test 파일로 RED 먼저.

## 못 찾은 것
- 다른 컨벤션 없음. lint 명령 비어 있음.
