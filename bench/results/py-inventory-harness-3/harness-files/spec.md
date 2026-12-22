# app/inventory.py 에 재고 예약 Inventory 와 InsufficientStock 구현 (TASK.md)

## 목표
`Inventory` 의 스텁 메서드 6개를 TASK.md 규칙대로 구현한다. 재시도해도 안전한(멱등) 예약, 해제, 확정이 핵심이다. 표준 라이브러리만 쓴다.

## 범위 밖
- 스레드 안전성/락, 영속화, 로깅
- sku·request_id 의 형식 검증 (TASK.md 에 규칙 없음)
- 재고 차감(add_stock 음수 등), 예약 조회 API 같은 새 메서드
- `app/__init__.py`, TASK.md, harness.json 수정

## 바꿀 파일
- `app/inventory.py` — 기존 골격(`InsufficientStock`, `Inventory` 시그니처)을 그대로 두고 메서드 본문만 바꾼다. 상태 예시: `_on_hand: dict[sku,int]`, `_reserved: dict[sku,int]`, `_requests: dict[request_id, (sku, qty, state)]`, state 는 `"reserved" | "released" | "committed"`. qty 검사 헬퍼 하나 (`type(qty) is int and qty > 0`, 아니면 ValueError).
- `tests/test_inventory.py` — 새로. unittest. **테스트 메서드 이름은 반드시 `test_C<n>_` 로 시작**한다 (예: `test_C4_same_request_retry_returns_true_once`). verify 명령이 `-k test_C<n>_` 로 기준별 실행한다. 기준마다 최소 한 개.

## 수용 기준
1. C1 add_stock 누적, on_hand/available 일치, 모르는 sku 는 0 — `-k test_C1_`
2. C2 reserve 성공 시 True, available 만 감소, on_hand 그대로, available == qty 경계 성공 — `-k test_C2_`
3. C3 available < qty 면 InsufficientStock(Exception 하위), 상태 불변. 모르는 sku 예약도 InsufficientStock. 실패한 id 는 기록 안 됨 → 보충 후 같은 id 로 성공 — `-k test_C3_`
4. C4 같은 id·sku·qty 재호출은 True, 두 번 예약 안 됨 (그사이 재고가 부족해져도 True) — `-k test_C4_`
5. C5 활성 예약 id 를 다른 sku 또는 다른 qty 로 → ValueError, 상태 불변. 재고 부족 상황이어도 ValueError 가 먼저 — `-k test_C5_`
6. C6 release/commit 된 id 로 reserve → 같은 인자라도 ValueError, 상태 불변 — `-k test_C6_`
7. C7 release: available 복원(on_hand 그대로) / 모르는 id KeyError / 두 번째 호출 무변화 / 확정된 id ValueError — `-k test_C7_`
8. C8 commit: on_hand 감소, available 그대로 / 모르는 id KeyError / 두 번째 호출 무변화 / 해제된 id ValueError — `-k test_C8_`
9. C9 add_stock·reserve 의 qty 가 0, 음수, 2.5, 2.0, True, False, "3" 이면 ValueError, 상태 불변. 10**18 은 정상 — `-k test_C9_`
10. C10 표준 라이브러리만 import — ast 로 import 를 모아 `sys.stdlib_module_names` 와 비교
11. C11 `python3 -m compileall -q app` 와 전체 테스트 통과

각 verify 는 `grep -q 'def test_C<n>_'` 로 테스트 존재를 먼저 확인한다 (Python 버전에 따라 0건 실행이 exit 0 이 되는 것을 막기 위해).

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 모든 줄 — add_stock/on_hand/available, reserve 성공·부족·멱등·불일치·재사용, release 3종 예외/무변화, commit 3종 예외/무변화, qty 검증 — 이 C1~C9 테스트로 하나씩 확인되는가. 하나라도 테스트가 없으면 감점.
- 경계 처리 (25): available == qty 경계, 모르는 sku, 실패 후 상태 불변, qty 의 0·음수·소수(2.0 포함)·bool·문자열·큰 정수, 해제/확정 후 재호출.
- 단순성 (15): dict 몇 개와 상태 문자열 정도로 끝나는가. 불필요한 클래스 계층, 락, 로깅, 쓰지 않는 메서드/필드가 없는가.

## 위험
- `bool` 은 `int` 하위라 `isinstance(qty, int)` 만 쓰면 True 가 통과한다 → `type(qty) is int` 또는 bool 명시 제외.
- reserve 에서 재고 검사를 request_id 검사보다 먼저 하면 C4(재시도 시 재고 부족)·C5(ValueError 우선)가 깨진다. 순서: qty 검증 → request_id 기존 상태 검사 → 재고 검사 → 기록.
- InsufficientStock 실패 시 request_id 를 기록하면 C3 의 재시도가 깨진다.
- commit 시 on_hand 와 reserved 를 둘 다 줄이지 않으면 available 이 변한다.

## 열린 질문
- 재고 부족으로 실패한 reserve 의 request_id 를 기록하나? — 기록하지 않는다 — TASK.md 7행 "성공하면 True", 8행 멱등은 "예약"이 된 경우만 말함. 실패는 예약이 아니다.
- 같은 id 재시도 시 그사이 available 이 부족해졌으면? — 재고를 다시 보지 않고 True — 8행 "두 번 예약하지 않고 True (재시도 안전)". 이미 잡힌 예약이므로.
- reserve 에서 qty 불일치와 재고 부족이 동시에면? — ValueError 우선 — 9행은 request_id 오용 규칙이고 재고와 무관. 검사 순서를 고정해 테스트 가능하게 함.
- 해제/확정된 id 를 같은 sku·qty 로 reserve 하면? — ValueError — 10행이 8행보다 구체적("이미 해제나 확정된 id 로 다시 예약하면 ValueError").
- 2.0 같은 정수값 float 은? — ValueError — 13행 "소수" 와 "양의 정수", bool 까지 막는 것으로 보아 타입이 int 여야 함.
- 문자열 등 숫자가 아닌 qty 는 TypeError 인가? — ValueError — 13행 "양의 정수가 아니면 ValueError".
- qty 검증과 request_id 검사의 순서 (잘못된 qty 로 기존 id 재호출) — qty 검증 먼저, 어느 쪽이든 ValueError 라 결과 동일 — 근거: 13행이 모든 qty 입력에 적용.
- release/commit 반환값 — None — TASK.md 에 반환값 언급 없음 (reserve 만 True 명시).

## 가정 (오케스트레이터가 추천안으로 정한 것)
- 위 열린 질문 전부 추천안으로 진행한다.
- sku·request_id 는 해시 가능한 아무 값으로 받고 검증하지 않는다.
