## 바꾼 파일
- src/ranges.js — mergeRanges 구현 (타입 확인, 정규식 파싱·값 검증, 자정 분할, 정렬, 병합, HH:MM 복원)
## 수용 기준 확인
1~15. 통과 — `node .claude/hooks/lib/spec.js verify` 15/15, `node --test` 23개 통과
## 실행한 명령
$ node --check src/*.js && node --test → 23 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 15/15 통과
## 남긴 것
- 없음 (테스트 파일 수정 없음)
