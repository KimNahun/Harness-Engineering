## 바꾼 파일
- app/duration.py — parse/format 구현 (정규식 2개 + Decimal, 표준 라이브러리만)
## 수용 기준 확인
1. 통과 — `node $H/spec.js verify` 23/23, unittest 23개 OK
## 실행한 명령
$ python3 -m compileall -q app → 통과
$ python3 -m unittest discover -s tests -t . → 23 tests OK
$ node $H/spec.js verify → 23/23 통과
## 남긴 것
- 없음 (lint 명령은 비어 있음)

## 2회차
- `app/duration.py` — Decimal → fractions.Fraction. 정수 판정 `total.denominator != 1`.
- 확인: `parse("1"*30+"s")` 정확, `parse("1000000000000000000000000000.5s")` ValueError, 왕복 `10**30+1`·`2**127` 성립 (python3 -c 수동 확인).
- 남긴 것: eval-1 고칠 것 2번(테스트 추가)은 TDD 단계상 테스트가 잠겨 하지 못함.
