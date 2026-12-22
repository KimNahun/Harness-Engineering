# 지도: money-split (allocate 구현)

## 관련 파일
- `src/allocate.js:3` — `allocate(total, ratios)` 본체. 현재 `throw new Error('not implemented')` 뿐. `module.exports = { allocate }` (7행).
- `TASK.md` — 요구사항 원문.
- `package.json` — `"test": "node --test"`.
- `harness.json` — tdd: true, source `src/`, tests `test/`, build `node --check src/*.js`, test `node --test`.
- `test/.gitkeep` — 테스트 아직 없음.

## 흐름
`allocate(total, ratios)` (미구현) → 정수 배열 (합 = total). 테스트: `npm test` → `node --test` → `test/*.test.js`.

## 재사용할 것
없음. src/ 에 헬퍼 없음.

## 주의
- `total * ratio` 가 안전 정수 범위를 넘을 수 있음 (MAX_SAFE_INTEGER 요구). BigInt 등 정확한 계산 고려.
- TDD: RED 이후 테스트 수정 금지.
