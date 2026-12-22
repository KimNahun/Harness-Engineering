# map
## 관련 파일
- `src/csv.js:3` — `parseCsv(text, options = {})` 스텁 (`throw new Error('not implemented')`), `module.exports = { parseCsv }`.
- `TASK.md` — 요구사항 원문.
- `harness.json` — tdd: true, test: `node --test`, build: `node --check src/*.js`.
- `package.json` — `"test": "node --test"`, 의존성 없음.
- `test/` — `.gitkeep` 만 있음.
## 흐름
호출자 → parseCsv → (현재 throw). 구현할 것: 텍스트 → 행 배열, header 옵션이면 객체 배열.
## 재사용할 것
없음.
## 테스트
없음.
