# 지도

## 관련 파일
- `src/ranges.js:3` - `mergeRanges(ranges)` 스텁 (`throw new Error('not implemented')`), `module.exports = { mergeRanges }`. 구현 대상.
- `TASK.md` - 요구사항 원문.
- `harness.json` - 스택·명령·루브릭.
- `package.json` - `"test": "node --test"`, 의존성 없음.
- `test/.gitkeep` - 테스트 아직 없음.

## 흐름
호출자 없음 → `mergeRanges(ranges)` → 반환 배열.

## 재사용할 것
- 기존 헬퍼 없음. 파싱·자정 분할·병합은 `src/ranges.js` 안에.

## 테스트
- 없음. tdd: true.

## 명시되지 않은 부분
- 앞뒤 공백 허용 여부, 입력이 배열이 아닐 때, 원소가 문자열이 아닐 때.
