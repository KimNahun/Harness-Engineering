# map

## 관련 파일
- `src/semver.js:3` — `compare(a, b)` 스텁 (`throw new Error('not implemented')`)
- `src/semver.js:7` — `satisfies(version, range)` 스텁
- `src/semver.js:11` — `module.exports = { compare, satisfies }`. 공개 API 두 개뿐
- `TASK.md` — 요구사항 원본
- `package.json` — `"test": "node --test"`, 외부 의존성 없음
- `harness.json` — source `src/`, tests `test/`, tdd true

## 흐름
순수 함수 두 개. 호출자 없음. 저장 데이터 없음.

## 재사용할 것
없음 (src 에 semver.js 한 파일뿐).

## 테스트
없음. `test/.gitkeep` 만 있다.
