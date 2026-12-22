## 바꾼 파일
- src/semver.js — compare/satisfies 구현 (정규식 버전 파서 + 비교식 파서, BigInt 비교, ^ ~ x 범위를 [op, version] 쌍으로 전개)
## 수용 기준 확인
1. C1~C14 통과 — `node .claude/hooks/lib/spec.js verify` 14/14
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 13 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 14/14 통과
## 남긴 것
- 없음 (테스트 파일은 수정하지 않음)
