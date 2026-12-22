## 바꾼 파일
- src/semver.js — compare, satisfies 구현 (버전 파서 1개, 프리릴리스 비교, 비교식 파서/판정; 내부 도우미는 내보내지 않음)
## 수용 기준 확인
1~12. 통과 — `node .claude/hooks/lib/spec.js verify` 12/12, `npm test` 16개 통과
## 실행한 명령
$ node --check src/semver.js → 통과
$ npm test → 16 pass / 0 fail
$ node .claude/hooks/lib/spec.js verify → 12/12 통과
## 남긴 것
- 열린 질문은 spec.md 추천안대로 구현. 단독 `x`/`X` 토큰도 `*` 처럼 허용(명세에 명시 없음).
- 테스트 파일은 수정하지 않음.
