# map

## 관련 파일
- `src/allocate.js:3` — `allocate(total, ratios)` 스텁 (`throw new Error('not implemented')`), `module.exports = { allocate }`.
- `TASK.md` — 요구사항.
- `harness.json` — source `src/`, tests `test/`, tdd true, build `node --check src/*.js`, test `node --test`. rubric pass 7.5 / floor 5 / maxRounds 3.
- `package.json` — `"test": "node --test"`, 의존성 없음.
- `test/.gitkeep` — 테스트 파일 아직 없음.

## 흐름
allocate → 입력 검증(RangeError) → floor(total*ratio/sum) → 소수 부분 큰 순 1원씩 배분(동률은 앞쪽) → 새 배열 반환. I/O 없음.

## 재사용할 것
없음.

## 테스트
새로 `test/` 에 node:test 파일 작성.
