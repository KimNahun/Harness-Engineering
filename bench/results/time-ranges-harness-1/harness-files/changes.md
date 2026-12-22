## 바꾼 파일
- src/ranges.js — mergeRanges 구현 (파싱→자정 분할→정렬→병합→포맷, require 없음)
## 수용 기준 확인
1~10. 통과 — `node .claude/hooks/lib/spec.js verify` 10/10, `npm test` 15 pass
## 실행한 명령
$ npm test → 15 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 10/10 통과
$ node --check src/*.js → ok
## 남긴 것
- 없음 (테스트 파일은 수정하지 않음)
