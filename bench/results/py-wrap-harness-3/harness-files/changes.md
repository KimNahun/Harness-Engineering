## 바꾼 파일
- app/wrap.py — 스텁을 wrap 구현으로 교체 (폭 함수 + 문단 루프 + greedy 채우기, unicodedata 만 import)
## 수용 기준 확인
1-15. 통과 — spec.js verify 15/15, unittest 17개 OK
## 실행한 명령
$ python3 -m unittest discover -s tests -t . → 17 tests OK
$ node .claude/hooks/lib/spec.js verify → 15/15 통과
$ python3 -m compileall -q app → 통과
## 남긴 것
- 없음. 테스트 파일은 건드리지 않음.

## 2회차 변경
- app/wrap.py:15 — 단어 분리를 `str.split()` 에서 `[w for w in paragraph.replace("\t", " ").split(" ") if w]` 로 변경 (스페이스·탭만 구분자)
- 확인: unittest 및 spec.js verify 결과는 아래 보고 참고
