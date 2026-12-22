## 바꾼 파일
- src/semver.js — compare, satisfies 구현 (정규식 파서 하나, BigInt 비교, ^ ~ x 를 >=/< 쌍으로 풀어 한 경로로 판정, 묶음 단위 프리릴리스 규칙)
## 수용 기준 확인
1~27. 통과 — spec.js verify 27/27, node --test 25개 통과
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 25 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 27/27 통과
## 남긴 것
- 없음. 테스트 파일은 건드리지 않음
