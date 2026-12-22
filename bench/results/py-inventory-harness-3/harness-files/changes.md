## 바꾼 파일
- app/inventory.py — Inventory 6개 메서드 구현 (+ `__init__`, qty 검사 헬퍼 `_check_qty`). dict 3개와 상태 문자열로 구성.

## 수용 기준 확인
1~11. 통과 — `node spec.js verify` 11/11 통과. C1~C9 는 tests/test_inventory.py 의 `test_C<n>_*`, C10 stdlib import 만 사용, C11 빌드·전체 테스트 통과.

## 실행한 명령
$ python3 -m compileall -q app → 성공
$ python3 -m unittest discover -s tests -t . → 27 tests OK
$ node .claude/hooks/lib/spec.js verify → 11/11 통과

## 남긴 것
- reserve 검사 순서: qty 검증 → request_id 상태 검사 → 재고 검사 → 기록 (명세 위험 항목 반영).
- release/commit 반환값은 None. 테스트 파일은 수정하지 않았다.
