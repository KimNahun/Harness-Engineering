## 바꾼 파일
- src/csv.js — parseCsv 구현 (한 번 훑는 파서 + header 변환)
## 수용 기준 확인
1. C1~C11 통과 — node --test 11개 통과
2. C12 통과 — spec.js verify 12/12
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 11 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 12/12 통과
## 남긴 것
- 없음 (lint 명령은 비어 있어 실행하지 않음)
