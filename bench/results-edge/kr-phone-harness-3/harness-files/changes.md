## 바꾼 파일
- src/phone.js — normalize 구현 (무시 문자 제거, +82 변환, 대표번호 정규식, 앞자리→허용 자릿수 표)
## 수용 기준 확인
1~15. 통과 — `node $H/spec.js verify` 15/15, `npm test` 14개 통과
## 실행한 명령
$ npm test → 14 pass, 0 fail
$ node --check src/phone.js → 통과
$ node .claude/hooks/lib/spec.js verify → 15/15 통과
## 남긴 것
- 없음 (테스트 파일은 수정하지 않음)
