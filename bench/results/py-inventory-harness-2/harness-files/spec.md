# 재고 예약 Inventory 클래스 구현 (재시도 안전 reserve, release/commit 상태 전이)

## 목표
`app/inventory.py` 의 스텁 `Inventory` 6개 메서드를 TASK.md 대로 구현하고, `tests/` 에 unittest 로 모든 규칙·예외를 확인한다. 표준 라이브러리만 쓴다.

## 범위 밖
- sku·request_id 타입/형식 검증
- 스레드 안전성, 영속화, 로깅
- 재고 차감 API, 예약 목록 조회 등 TASK.md 에 없는 메서드
- `InsufficientStock` 정의 변경 (이미 있음, 그대로 둔다)

## 바꿀 파일
- `app/inventory.py` — 6개 메서드 구현. 상태는 sku 별 on_hand 정수, request_id 별 (sku, qty, 상태) 기록이면 충분. qty 검증은 작은 헬퍼 하나로 add_stock·reserve 가 함께 쓴다.
- `tests/test_inventory.py` — 새로. 수용 기준 Cn 마다 `test_c<N>_...` 이름의 테스트를 둔다 (C19 가 이름을 검사한다).

## 수용 기준
각 기준의 확인 명령은 `.harness/spec.json` 의 `verify` (프로젝트 루트에서 실행, 통과면 exit 0).
1. C1 모르는 sku 의 on_hand·available 은 0
2. C2 add_stock 은 sku 별로 누적, 다른 sku 영향 없음
3. C3 add_stock qty 가 0·음수·1.5·1.0·True·False·'1'·None 이면 ValueError, 재고 불변
4. C4 reserve 성공 시 `True`(is True), available 만 감소
5. C5 available < qty 면 InsufficientStock, 상태 불변. available == qty 는 성공. 모르는 sku 는 InsufficientStock
6. C6 같은 id·같은 sku·qty 재호출은 True, 이중 예약 없음 (재고가 바닥나도 True)
7. C7 같은 id·다른 sku 또는 qty 는 ValueError, 상태 불변
8. C8 release/commit 된 id 로 재예약(같은 sku·qty 여도)은 ValueError
9. C9 reserve qty 가 양의 정수가 아니면 ValueError, id 미기록
10. C10 release 는 available 복원, on_hand 불변
11. C11 release: 모르는 id KeyError, 이미 해제된 id 는 no-op
12. C12 commit 된 id 를 release 하면 ValueError
13. C13 commit 은 on_hand 와 예약 수량을 함께 줄여 available 불변
14. C14 commit: 모르는 id KeyError, 이미 확정된 id 는 no-op
15. C15 release 된 id 를 commit 하면 ValueError
16. C16 InsufficientStock 으로 실패한 reserve 는 id 를 기록하지 않음
17. C17 10**18 규모 수량도 정확, 같은 sku 여러 예약 합산
18. C18 인스턴스·sku 간 상태 독립
19. C19 `python3 -m unittest discover -s tests -t .` 통과 + `test_c1_`~`test_c18_` 테스트 존재
20. C20 app/inventory.py 는 표준 라이브러리만 import

## 채점 기준 풀이
- 요구 충족 (60, critical): C1~C16 의 규칙·예외가 전부 구현되고, 각각 tests/ 의 `test_c<N>_` 테스트로 확인된다 (C19). 예외 타입이 정확해야 한다 (ValueError / KeyError / InsufficientStock 혼동 금지). 예외 발생 시 상태가 바뀌지 않는지도 테스트가 본다.
- 경계 처리 (25): qty 0·음수·소수(1.0 포함)·bool·문자열·None 거부 (C3, C9), available == qty 경계 (C5), 모르는 sku/id (C1, C5, C11, C14), 큰 수 (C17), 실패한 예약의 흔적 없음 (C16).
- 단순성 (15): dict 두 개 수준의 상태, qty 검증 헬퍼 하나. 불필요한 클래스 계층·로깅·락·타입 검증·추가 API 가 없다.

## 위험
- `bool` 은 `int` 하위 타입 — `type(qty) is int` 또는 bool 별도 배제가 필요.
- 재시도 reserve 에서 available 을 먼저 검사하면 C6 실패. 검사 순서: qty 검증 → 기존 id 처리 → 재고 검사 → 기록.
- 실패한 reserve(ValueError·InsufficientStock)가 id 를 기록하면 C9·C16 실패.
- `sys.stdlib_module_names` 는 Python 3.10+ 필요 (C20 verify). 낮은 버전이면 C20 은 수동 확인.

## 열린 질문
(없음 — 모두 아래 가정으로 정함)

## 가정 (오케스트레이터가 추천안으로 정한 것)
- sku 유효성: 검증하지 않는다 (dict 키로 쓸 수 있으면 됨). 근거: TASK.md 는 qty 검증만 규정하고 sku 는 "모르는 sku 는 0" 외 언급 없음. 단순성 기준.
- add_stock 의 qty 검증: 한다. 근거: TASK.md 13행 "`qty` 가 양의 정수가 아니면 ValueError" 가 메서드를 가리지 않고, 5행 add_stock 도 "qty 는 양의 정수".
- "소수" 판정: `int` 타입(bool 제외)이 아니면 모두 ValueError. `1.0`, 문자열 `'1'`, `None` 도 ValueError (TypeError 아님). 근거: 13행이 bool 까지 명시적으로 막아 타입 기준 검증을 뜻함; 예외 종류를 하나로 두는 쪽이 단순.
- reserve 의 qty 검증은 request_id 상태 검사보다 먼저 한다. 어느 순서든 결과는 ValueError 라 관찰 차이는 없다.
- reserve 실패(InsufficientStock 또는 ValueError) 시 request_id 는 기록되지 않는다 → 이후 release/commit 은 KeyError, 재고 보충 후 같은 id 로 재예약 가능. 근거: 8행 "재시도 안전" — 실패한 시도를 재시도할 수 있어야 함.
- 같은 id·같은 sku·qty 재호출은 현재 재고와 무관하게 True (재검사 안 함). 근거: 8행 "두 번 예약하지 않고 True".
- release/commit 된 id 로 reserve 하면 sku·qty 가 같아도 ValueError. 근거: 10행이 조건 없이 ValueError.
- 모르는 sku 에 reserve → available 0 이므로 InsufficientStock (KeyError 아님). 근거: 6행 "모르는 sku 는 0" + 7행 규칙.
- release/commit 의 no-op 재호출은 반환값을 규정하지 않는다 (None 이어도 됨). 테스트는 상태 불변만 본다.
- request_id 는 인스턴스마다 독립이며 타입 검증하지 않는다.
