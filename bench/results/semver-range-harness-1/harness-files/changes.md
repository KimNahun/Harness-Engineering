## 바꾼 파일
- src/semver.js — compare/satisfies 구현 (정규식 파서, BigInt 비교, ^ ~ x 를 비교식 쌍으로 펼침, 묶음별 프리릴리스 규칙)
## 수용 기준 확인
1. C1–C12 통과 — `node .claude/hooks/lib/spec.js verify` 12/12, `node --test` 10개 통과
## 실행한 명령
$ node --test → 10 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 12/12 통과
## 남긴 것
- 없음 (테스트 파일은 수정하지 않음)
