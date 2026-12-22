## 바꾼 파일
- src/allocate.js — 스텁을 BigInt 기반 정확 계산 구현으로 교체 (비율은 double 의 정확한 값을 2의 거듭제곱 배율로 정수화)
## 수용 기준 확인
1~11. 통과 — `node .claude/hooks/lib/spec.js verify` 11/11, `node --test` 10 pass
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 10 pass 0 fail
$ node .claude/hooks/lib/spec.js verify → 11/11 통과
## 남긴 것
- 없음 (테스트 파일은 기존 것을 수정하지 않음)
