# 재고 예약

`app/inventory.py` 에 `Inventory` 클래스와 예외 `InsufficientStock` (Exception 하위)을 구현한다. 표준 라이브러리만 쓴다.

- `add_stock(sku, qty)`: 들어온 재고. `qty` 는 양의 정수
- `on_hand(sku)`: 창고에 있는 수량, `available(sku)`: `on_hand - 예약된 수량`. 모르는 sku 는 0
- `reserve(sku, qty, request_id)`: 예약. `available < qty` 면 `InsufficientStock`. 성공하면 `True`
  - **같은 `request_id` 를 같은 sku·qty 로 다시 부르면** 두 번 예약하지 않고 `True` (재시도 안전)
  - 같은 `request_id` 를 다른 sku 나 qty 로 부르면 `ValueError`
  - 이미 해제(release)나 확정(commit)된 `request_id` 로 다시 예약하면 `ValueError`
- `release(request_id)`: 예약을 풀어 available 을 되돌린다. 모르는 id 는 `KeyError`. 이미 해제된 것을 다시 부르면 아무 일도 하지 않는다. 확정된 것을 해제하면 `ValueError`
- `commit(request_id)`: 출고 확정. on_hand 와 예약 수량이 함께 줄어든다 (available 은 그대로). 모르는 id 는 `KeyError`. 이미 확정된 것을 다시 부르면 아무 일도 하지 않는다. 해제된 것을 확정하면 `ValueError`
- `qty` 가 양의 정수가 아니면(0, 음수, 소수, `bool`) `ValueError`

테스트는 `tests/` 에 `unittest` 로 쓴다. `python3 -m unittest discover -s tests -t .` 로 돈다.
