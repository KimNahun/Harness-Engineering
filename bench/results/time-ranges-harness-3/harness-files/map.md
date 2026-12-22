## 관련 파일
- `src/ranges.js:3` — `mergeRanges(ranges)` 스텁 (`throw new Error('not implemented')`), `module.exports = { mergeRanges }`. 구현 대상.
- `TASK.md` — 요구사항 원문.
- `harness.json` — tdd: true, source src/, tests test/, build `node --check src/*.js`, test `node --test`.
- `package.json` — `"test": "node --test"`. 외부 패키지 없음.
- `test/.gitkeep` — 테스트 없음.

## 흐름
호출자 없음. 진입점은 `mergeRanges` 하나: 입력 → 파싱·검증 → 자정 넘김 분할 → 정렬 → 병합 → 새 배열.

## 재사용할 것
없음.

## 테스트
없음. TDD 이므로 RED 먼저. `test/` 에 node:test.
