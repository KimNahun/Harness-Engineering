## 바꾼 파일
- src/allocate.js — allocate 구현 (검증, 비율을 BigInt 로 정확 변환, 음의 무한대 내림, 최대 잔여 분배)
## 수용 기준 확인
1~11. 통과 — `node $H/spec.js verify` 11/11, `node --test` 13개 통과
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 13 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 11/11 통과
## 남긴 것
- 없음. 테스트는 수정하지 않았다.
