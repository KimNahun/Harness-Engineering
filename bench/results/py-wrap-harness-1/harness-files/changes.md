## 바꾼 파일
- app/wrap.py — wrap() 구현 (폭 헬퍼 2개, 문단 채움 헬퍼 1개, unicodedata 만 import)
## 수용 기준 확인
1. C1~C20 통과 — `node .claude/hooks/lib/spec.js verify` 20/20, unittest 19개 OK
## 실행한 명령
$ python3 -m unittest discover -s tests -t . → 19 tests OK
$ node .claude/hooks/lib/spec.js verify → 20/20 통과
$ python3 -m compileall -q app → 성공
## 남긴 것
- 없음. 테스트는 수정하지 않음
