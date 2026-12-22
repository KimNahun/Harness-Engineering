# 지도: compare / satisfies 구현 (TASK.md)

## 관련 파일
- src/semver.js:3 — `compare(a, b)` 스텁 (`throw new Error('not implemented')`)
- src/semver.js:7 — `satisfies(version, range)` 스텁
- src/semver.js:11 — `module.exports = { compare, satisfies }`. 이름·시그니처 유지
- TASK.md — 요구사항 원문
- harness.json — source `src/`, tests `test/`, tdd true, build `node --check src/*.js`, test `node --test`
- package.json — `"test": "node --test"`, 외부 의존성 없음

## 흐름
`node --test` → test/ 테스트 → `require('../src/semver')` → compare / satisfies → 값 또는 TypeError. 순수 함수 두 개, I/O 없음.

## 재사용할 것
- 기존 파싱·비교 유틸 없음. 파싱 헬퍼는 새로 만든다.

## 테스트
- test/ 에는 `.gitkeep` 만 있다. 새 테스트는 `test/*.test.js` 로 `node:test` 사용.

## 못 찾은 것
- 지난 `.harness/` 작업 기록 없음.
