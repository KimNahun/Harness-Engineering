## 지도: 재고 예약 (Inventory)

**관련 파일**
- `app/inventory.py:1` — `InsufficientStock(Exception)` 정의 (이미 있음).
- `app/inventory.py:5` — `Inventory` 클래스. 메서드 6개(add_stock, on_hand, available, reserve, release, commit) 모두 `raise NotImplementedError` 스텁.
- `app/__init__.py`, `tests/__init__.py` — 비어 있음. 테스트 파일 없음.

**흐름 (구현 대상)**
- 상태 후보: sku 별 on_hand, request_id 별 {sku, qty, 상태(reserved/released/committed)}.
- available(sku) = on_hand(sku) − 해당 sku 의 reserved 합.
- commit 은 on_hand 와 예약 수량을 함께 줄여 available 은 그대로.

**재사용할 것**: 없음 (표준 라이브러리만).

**테스트 실행**
- test: `python3 -m unittest discover -s tests -t .`
- build: `python3 -m compileall -q app`
- tdd: true → 실패 테스트 먼저.
