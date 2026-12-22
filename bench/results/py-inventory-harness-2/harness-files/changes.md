## 바꾼 파일
- app/inventory.py — 6개 메서드 구현 (dict 3개: on_hand, reserved, requests; qty 검증 헬퍼 `_check_qty` 하나)
## 수용 기준 확인
1~20. 통과 — `spec.js verify` 20/20, unittest 19개 OK
## 실행한 명령
$ python3 -m unittest discover -s tests -t . → OK (19 tests)
$ python3 -m compileall -q app → 통과
$ node .claude/hooks/lib/spec.js verify → 20/20 통과
## 남긴 것
- 없음 (lint 명령은 harness.json 에서 비어 있어 실행하지 않음)
