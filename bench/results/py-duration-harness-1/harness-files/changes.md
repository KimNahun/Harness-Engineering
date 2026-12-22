## 바꾼 파일
- app/duration.py — parse(Fraction + 정규식 하나, 짧은/ISO 공유)와 format 구현
## 수용 기준 확인
1~11 (C1–C11) 전부 통과 — `node .claude/hooks/lib/spec.js verify` 11/11, unittest 11개 OK
## 실행한 명령
$ python3 -m compileall -q app → 통과
$ python3 -m unittest discover -s tests -t . → 11 tests OK
$ node .claude/hooks/lib/spec.js verify → 11/11 통과
## 남긴 것
- lint 명령은 비어 있어 실행하지 않음. 테스트 수정 없음.
- "PT1H 30M" 은 짧은 형식과 패턴을 공유해 허용됨 (가정 A1).
