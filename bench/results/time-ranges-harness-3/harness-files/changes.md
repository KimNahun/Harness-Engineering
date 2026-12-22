## 바꾼 파일
- src/ranges.js — mergeRanges 구현 (도우미 parse/pad/format 은 내보내지 않음)
## 수용 기준 확인
1~15. 통과 — `spec.js verify` 15/15, `node --test` 18/18
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 18 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 15/15 통과
## 남긴 것
- 없음. 테스트 파일은 수정하지 않음.
