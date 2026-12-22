## 바꾼 파일
- src/phone.js — normalize 구현 (앞자리 표 TABLE 한 곳, 처리 5단계)
## 수용 기준 확인
1. C1-C13 통과 — npm test 13개 pass, fail 0
## 실행한 명령
$ node --check src/*.js && npm test → 통과 (pass 13, fail 0)
## 남긴 것
- 없음. 테스트 파일은 수정하지 않음

## 2회차 (피드백)
- src/phone.js — 죽은 코드 `intl` 변수와 `!intl &&` 조건 삭제
$ node --check src/*.js && npm test && node .claude/hooks/lib/spec.js verify → 통과 (pass 13, fail 0; verify 13/13)
