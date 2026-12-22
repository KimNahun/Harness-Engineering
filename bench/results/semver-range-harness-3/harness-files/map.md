# map

## 관련 파일
- `src/semver.js:3` — `compare(a, b)` 스텁 (`throw new Error('not implemented')`).
- `src/semver.js:7` — `satisfies(version, range)` 스텁.
- `src/semver.js:11` — `module.exports = { compare, satisfies }`.
- `TASK.md` — 요구사항 원문.
- `harness.json` — tdd: true, build `node --check src/*.js`, test `node --test`.
- `package.json` — `"test": "node --test"`, 의존성 없음.

## 흐름
`node --test` → `test/*` (현재 `.gitkeep` 만) → `require('../src/semver')` → compare / satisfies.

## 재사용할 것
- 없음. 기존 semver 유틸 없음.

## 테스트
- 없음. `test/` 에 `.gitkeep` 만.
