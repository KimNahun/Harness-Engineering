# map

## 관련 파일
- src/semver.js:3 — compare(a, b) 스텁 (throw not implemented)
- src/semver.js:7 — satisfies(version, range) 스텁
- src/semver.js:11 — module.exports = { compare, satisfies } (공개 API 두 개)
- TASK.md — 요구사항 원문
- harness.json — tdd: true, test: node --test, build: node --check src/*.js
- package.json — "test": "node --test", 외부 의존성 없음

## 흐름
node --test (test/) → require('../src/semver.js') → compare / satisfies. 순수 함수, I/O 없음.

## 재사용할 것
제품 코드에 재사용할 기존 유틸 없음. src/semver.js 안에 새로 작성.

## 테스트
test/ 에 .gitkeep 만 있음. node:test 로 새로 작성.
