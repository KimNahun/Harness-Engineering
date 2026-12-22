# map

## 관련 파일
- src/csv.js:3 — `parseCsv(text, options = {})` 스텁 (`throw new Error('not implemented')`), 7행 `module.exports = { parseCsv }`.
- TASK.md:3-12 — 요구사항 원문.
- harness.json — build `node --check src/*.js`, test `node --test`, tdd: true.
- package.json — `scripts.test` = `node --test`. 외부 패키지 없음.

## 흐름
호출부 없음 → parseCsv(text, options) → 문자 단위 파싱으로 행/칸 배열 → header:true 면 첫 행을 키로 객체 배열 → 반환.

## 재사용할 것
없음.

## 테스트
없음 (test/.gitkeep 뿐). test/ 에 새로 만든다.
