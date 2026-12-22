## 바꾼 파일
- src/semver.js — compare, satisfies 구현 (버전 파서 1개 + 비교식 확장 1개, BigInt 비교, require 없음)
## 수용 기준 확인
1. C1~C12 통과 — `node .claude/hooks/lib/spec.js verify` 12/12
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 11 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 12/12 통과
## 남긴 것
- 테스트 파일은 수정하지 않음. `||` 사이 빈 부분(예: `1.0.0 ||`)은 `*` 로 취급 (명세에 없는 경계)
