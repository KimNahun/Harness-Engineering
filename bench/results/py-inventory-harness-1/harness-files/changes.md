## 바꾼 파일
- app/inventory.py — Inventory·InsufficientStock 구현 (__init__, qty 검증 헬퍼 _check_qty, dict 3개로 상태 저장)
## 수용 기준 확인
1~10. 통과 — `node .claude/hooks/lib/spec.js verify` 10/10, unittest 36개 OK
## 실행한 명령
$ python3 -m compileall -q app → 통과
$ python3 -m unittest discover -s tests -t . → 36 tests OK
$ node .claude/hooks/lib/spec.js verify → 10/10 통과
## 남긴 것
- 없음 (테스트 파일은 수정하지 않음)
