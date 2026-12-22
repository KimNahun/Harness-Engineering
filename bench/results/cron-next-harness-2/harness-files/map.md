# 지도: cron-next

## 관련 파일
- `src/cron.js:3` — `nextRun(expr, from)` 스텁 (`throw new Error('not implemented')`).
- `src/cron.js:7` — `module.exports = { nextRun };` 유일한 export.
- `TASK.md` — 요구사항 전체.
- `package.json` — `"test": "node --test"`, 의존성 없음.

## 현재 상태
- `src/` 에는 `cron.js` 하나. `test/` 에는 `.gitkeep` 만 있다.
- 재사용할 기존 유틸 없음.

## 흐름
`nextRun(expr, from)` → (구현 후) 식 파싱 → 시각 탐색 → `Date` 반환. 저장·출력 경로 없음.
