## 바꾼 파일
- app/duration.py — parse(짧은 형식·ISO 정규식, Fraction 합계 정수 판정), format 구현
## 수용 기준 확인
1. 통과 — spec.js verify 21/21, unittest 23개 OK
## 실행한 명령
$ python3 -m compileall -q app → 통과
$ python3 -m unittest discover -s tests -t . → 23 tests OK
$ node .claude/hooks/lib/spec.js verify → 21/21 통과
## 남긴 것
- 없음
