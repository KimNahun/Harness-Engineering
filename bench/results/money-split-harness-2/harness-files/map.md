# map — TASK.md 구현 (allocate)

## 관련 파일
- `src/allocate.js:3` — `allocate(total, ratios)` 스텁. `throw new Error('not implemented')`, `module.exports = { allocate }`.
- `TASK.md` — 요구사항 원문 (합 보존, 내림 후 잔여 배분, 음수 total, 0 비율, RangeError 조건, 입력 불변, MAX_SAFE_INTEGER).
- `harness.json` — Node 20+, node:test, 외부 패키지 없음, tdd: true. build `node --check src/*.js`, test `node --test`.
- `package.json` — `"test": "node --test"`, 의존성 없음.
- `test/` — `.gitkeep` 만 있음.

## 흐름
`allocate` 가 유일한 진입점. 호출자 없음. 테스트가 require 로 직접 검증.

## 재사용할 것
없음. 새로 만든다.

## 테스트
없음. TDD 이므로 RED 먼저.
