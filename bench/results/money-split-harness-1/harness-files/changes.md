## 바꾼 파일
- src/allocate.js — 스텁을 BigInt 계산(십진 파싱, floorDiv, 나머지 큰 순 배분)으로 구현. export 는 `{ allocate }` 그대로.
## 수용 기준 확인
1-8. 통과 — `node .claude/hooks/lib/spec.js verify` 8/8, `npm test` 9 pass
## 실행한 명령
$ node --check src/allocate.js → 통과
$ npm test → 9 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 8/8 통과
## 남긴 것
- 없음 (테스트 수정 없음)
