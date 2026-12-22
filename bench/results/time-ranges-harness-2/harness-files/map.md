# map

## 관련 파일
- `src/ranges.js:3` — `mergeRanges(ranges)` 스텁 (`throw new Error('not implemented')`), export `{ mergeRanges }`.
- `TASK.md` — 요구사항: 자정 넘김 분할, `24:00` 끝 허용, 병합·정렬, 빈 배열, `RangeError` 조건, 입력 불변.
- `test/` — `.gitkeep` 만 있음. 테스트 없음.
- `package.json` — `"test": "node --test"`, 외부 패키지 없음.
- `harness.json` — tdd: true, build `node --check src/*.js`, test `node --test`.

## 흐름
호출자 → mergeRanges → 파싱·검증(RangeError) → 자정 넘김 분할 → 정렬 → 병합 → 새 배열 반환.

## 재사용할 것
없음. 시간 파싱 유틸이 저장소에 없다.

## 테스트
없음. node:test 로 test/ 에 새로 쓴다.
