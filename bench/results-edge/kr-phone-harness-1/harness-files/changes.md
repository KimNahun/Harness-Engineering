## 바꾼 파일
- src/phone.js — normalize 구현 (앞자리 표 RULES + 대표번호 정규식 한 줄)
## 수용 기준 확인
1~13. 통과 — node --test 13/13, spec.js verify 13/13
## 실행한 명령
$ node --check src/*.js && node --test → 통과 (pass 13, fail 0)
$ node .claude/hooks/lib/spec.js verify → 13/13 통과
## 남긴 것
- 없음 (테스트는 수정하지 않음)
