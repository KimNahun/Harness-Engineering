## 관련 파일
- `app/inventory.py:1` — `InsufficientStock(Exception)` 예외 정의 (`pass`).
- `app/inventory.py:5` — `Inventory` 클래스. 메서드 6개(add_stock, on_hand, available, reserve, release, commit)가 모두 `raise NotImplementedError` 스텁.
- `app/__init__.py`, `tests/__init__.py` — 비어 있음.
- `TASK.md` — 요구사항 원문.
- `harness.json` — source `app/`, tests `tests/`, tdd true, test: `python3 -m unittest discover -s tests -t .`

## 흐름
진입점 없음. 테스트 → `Inventory` 메서드 → 내부 상태. 저장 구조 없음.

## 재사용할 것
- `InsufficientStock`, `Inventory` 골격 (시그니처가 TASK.md 와 일치). 스텁 본문만 교체.

## 테스트
없음. `tests/` 에 unittest 파일을 새로 만든다 (TDD, 실패 테스트 먼저).

## 못 찾은 것
예약 상태 자료구조·request_id 추적 코드 없음 — 새로 설계.
