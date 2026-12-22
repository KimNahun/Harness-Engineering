# 지도: 버전 범위 판정 (compare, satisfies)

## 관련 파일
- src/semver.js:3 — `compare(a, b)` 스텁 (`throw new Error('not implemented')`)
- src/semver.js:7 — `satisfies(version, range)` 스텁
- src/semver.js:11 — `module.exports = { compare, satisfies }`. 시그니처 유지
- TASK.md — 요구사항 원문
- harness.json — tdd: true, build `node --check src/*.js`, test `node --test`
- package.json — `"test": "node --test"`, 외부 패키지 없음
- test/.gitkeep — 테스트 파일 없음

## 흐름
신규 구현. 호출자 없음. compare → -1/0/1, satisfies → boolean.

## 재사용할 것
- 없음 (src/ 에 semver.js 한 파일뿐)
- .claude/hooks/lib/tdd.js `red` — HEAD 대비 새/변경 테스트 파일을 찾아 실패 확인 후 .harness/red.json 기록

## 테스트
- 없음. test/ 에 node:test 로 새로 작성

## 못 찾은 것
- 반환 타입 명시(TASK.md 에 없음), 비교식 사이 공백 처리 세부
