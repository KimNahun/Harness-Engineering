# 지도: semver-range

## 관련 파일
- src/semver.js:3 — compare(a, b) 스텁. 현재 'not implemented' throw
- src/semver.js:7 — satisfies(version, range) 스텁. 현재 'not implemented' throw
- src/semver.js:11 — module.exports = { compare, satisfies }. 'use strict'
- TASK.md — 요구사항 원문
- package.json:4 — scripts.test = "node --test". 의존성 없음
- harness.json — Node 20+, node:test, 외부 패키지 없음, tdd: true

## 흐름
테스트: `npm test` → `node --test` → test/ (현재 .gitkeep만)
구현: src/semver.js 의 compare / satisfies 두 함수가 전부

## 재사용할 것
- 없음. 새로 만든다

## 테스트
- 없음
