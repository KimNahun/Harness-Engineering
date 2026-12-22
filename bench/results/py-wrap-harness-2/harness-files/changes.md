## 바꾼 파일
- app/wrap.py — wrap 구현 (보조: _width, _wrap_paragraph). re·unicodedata 만 사용
## 수용 기준 확인
1. C1~C15 통과 — unittest 14개 OK, spec.js verify 15/15
## 실행한 명령
$ python3 -m unittest discover -s tests -t . → 14 tests OK
$ node $H/spec.js verify → 15/15 통과
## 남긴 것
- 가정 섹션(Q1~Q7 추천안)대로 구현. 테스트는 수정하지 않음.
