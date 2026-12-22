# app/inventory.py 의 Inventory 재고 예약과 InsufficientStock 구현

## 목표
TASK.md 의 재고 예약 규칙을 `app/inventory.py` 의 기존 스텁(`Inventory`, `InsufficientStock`)에 구현한다. 재시도해도 안전한 멱등 예약(request_id), 해제(release)와 확정(commit) 상태 전이, qty 검증이 포함된다. 표준 라이브러리만 쓴다.

## 범위 밖
- 동시성(락), 영속화, 예약 만료
- sku 형식 검증, 재고를 직접 줄이는 API
- `app/inventory.py` 외 소스 파일 추가, 공개 메서드 추가

## 바꿀 파일
- `app/inventory.py` — 스텁 6개 메서드를 구현한다. 시그니처와 이름은 그대로 둔다. `__init__` 을 추가해 sku별 on_hand, sku별 예약 합계, `request_id -> (sku, qty, 상태)` 를 저장한다. 상태는 reserved / released / committed 세 가지다.
- `tests/test_inventory.py` — 새로 만든다. unittest 로 쓴다. **기준 하나당 TestCase 클래스 하나**를 두고 이름은 아래와 정확히 같아야 한다(verify 명령이 클래스 경로로 부른다).
  - `TestC01StockAndQuery`, `TestC02Reserve`, `TestC03Insufficient`, `TestC04IdempotentReserve`, `TestC05ConflictingReserve`, `TestC06ReserveAfterFinal`, `TestC07Release`, `TestC08Commit`, `TestC09InvalidQty`

## 수용 기준
1. C1: add_stock 은 sku별로 누적되고, on_hand와 available 이 그 합을 돌려준다. 모르는 sku 는 0 이다. sku 끼리 서로 영향이 없다. 10**18 같은 큰 수도 정확히 누적된다. 확인: `python3 -m unittest tests.test_inventory.TestC01StockAndQuery`
2. C2: reserve 가 성공하면 True 를 돌려준다. available 만 줄고 on_hand 는 그대로다. available 과 같은 qty 는 성공한다. 서로 다른 id 의 예약은 누적된다. 확인: `...TestC02Reserve`
3. C3: available < qty 면 InsufficientStock 을 던진다(`issubclass(InsufficientStock, Exception)`). 상태는 바뀌지 않는다. 모르는 sku 도 InsufficientStock 이다. 실패한 id 는 기록하지 않으므로, 재고를 채운 뒤 같은 id 로 예약하면 성공한다. 확인: `...TestC03Insufficient`
4. C4: 같은 id 를 같은 sku·qty 로 다시 reserve 하면 True 를 돌려주고 두 번 예약하지 않는다. 그 사이 available 이 0 이 되어도 True 다. 확인: `...TestC04IdempotentReserve`
5. C5: 활성 예약 id 를 다른 sku 나 다른 qty 로 부르면 ValueError 를 던지고 상태는 바뀌지 않는다. 확인: `...TestC05ConflictingReserve`
6. C6: release 되었거나 commit 된 id 로 다시 reserve 하면, 같은 sku·qty 라도 ValueError 다. 확인: `...TestC06ReserveAfterFinal`
7. C7: release 를 하면 available 이 돌아오고 on_hand 는 그대로다. 모르는 id 는 KeyError 다. 두 번째 release 는 아무 일도 하지 않는다. commit 된 id 를 release 하면 ValueError 를 던지고 수량은 그대로다. 확인: `...TestC07Release`
8. C8: commit 을 하면 on_hand 와 예약 수량이 함께 줄고 available 은 그대로다. 모르는 id 는 KeyError 다. 두 번째 commit 은 아무 일도 하지 않는다(on_hand 가 또 줄지 않는다). release 된 id 를 commit 하면 ValueError 를 던지고 수량은 그대로다. 확인: `...TestC08Commit`
9. C9: add_stock 과 reserve 에서 qty 가 0, -1, 1.5, 2.0, True, False, "1", None 이면 ValueError 를 던지고 상태는 바뀌지 않는다. 확인: `...TestC09InvalidQty`
10. C10: app/inventory.py 의 import 가 모두 표준 라이브러리이고, `compileall` 과 전체 `unittest discover` 가 통과한다. 확인: spec.json C10 명령

## 채점 기준 풀이
- 요구 충족(60, critical): TASK.md 의 규칙과 예외 하나하나가 C1~C9 의 테스트로 확인되는지 본다. 특히 멱등 재시도(C4), 상태 전이 6가지(C6~C8: 해제→예약, 확정→예약, 확정→해제, 해제→확정, 재해제, 재확정), 모르는 id 의 KeyError 를 확인한다.
- 경계 처리(25): qty 가 0, 음수, 소수, bool, 비정수 타입인 경우(C9). available 과 정확히 같은 qty(C2). 큰 수(C1). 모르는 sku(C1, C3). 예외가 난 뒤에도 상태가 바뀌지 않는지(C3, C5~C9).
- 단순성(15): 상태 저장은 dict 몇 개로 충분하다. 불필요한 클래스 계층, 로깅, 락, 추가 공개 API 가 없어야 한다. qty 검증은 헬퍼 하나로 공유한다.

## 위험
- reserve 에서 "같은 id 재시도" 판정을 재고 검사보다 먼저 해야 한다. 순서가 반대면 C4 가 깨진다.
- `isinstance(qty, int)` 만으로는 bool 이 통과한다. bool 을 따로 걸러야 한다.
- 예외를 던지는 경로에서 상태를 일부만 바꾸지 않도록, 모든 검사를 끝낸 뒤에 변경한다.
- 테스트 클래스 이름이 위 목록과 다르면 verify 가 실패한다.

## 열린 질문
- InsufficientStock 으로 실패한 request_id 를 기록하는가? — 추천: 기록하지 않는다(같은 id 로 나중에 재시도할 수 있다). — 근거: TASK.md 의 "재시도 안전"이라는 취지와, "해제/확정된 id 만 재예약 금지"라고 적혀 있고 실패한 id 에 대한 언급은 없다.
- "1", None 같은 비정수 타입에 TypeError 와 ValueError 중 무엇을 던지는가? — 추천: ValueError. — 근거: TASK.md 13행 "qty 가 양의 정수가 아니면 … ValueError".
- 2.0 처럼 값이 정수인 float 을 허용하는가? — 추천: 거부한다(ValueError). — 근거: TASK.md 가 "소수"를 금지 목록에 넣었고 bool 까지 거부할 만큼 타입을 엄격하게 본다.
- qty 검증과 request_id 상태 검사의 순서는? — 추천: qty 검증을 먼저 한다. — 근거: 근거 없음. 어느 쪽이든 ValueError 라 결과는 같고, 결과가 달라지는 조합(유효하지 않은 qty 로 기존 id 재시도)도 양쪽 모두 ValueError 이므로 사용자에게 묻지 않아도 된다.
- 예약 수량의 int 서브클래스 등 그 밖의 입력 — 추천: 다루지 않는다. — 근거: 근거 없음, 영향도 낮다.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- A1. InsufficientStock 으로 실패한 request_id 는 기록하지 않는다 (같은 id 로 나중에 재시도 가능).
- A2. "1", None 같은 비정수 타입 qty 도 ValueError.
- A3. 2.0 같은 정수값 float 도 거부(ValueError).
- A4. qty 검증을 request_id 상태 검사보다 먼저 한다.
- A5. int 서브클래스 등 그 밖의 입력은 다루지 않는다.
