## 바꾼 파일
- src/semver.js — compare/satisfies 구현. 내부에 버전 파서(parseVersion)와 비교식 파서(parseToken/parseRange)를 두고 공통 사용
## 수용 기준 확인
1-13. 통과 — `node .claude/hooks/lib/spec.js verify` 13/13, `npm test` 16 pass
## 실행한 명령
$ npm test → 16 pass, 0 fail
$ node --check src/*.js → 통과
$ node .claude/hooks/lib/spec.js verify → 13/13 통과
## 남긴 것
- 없음 (숫자 프리릴리스는 길이 후 문자열 비교로 정확 비교, 코어는 MAX_SAFE_INTEGER 초과 시 TypeError)
