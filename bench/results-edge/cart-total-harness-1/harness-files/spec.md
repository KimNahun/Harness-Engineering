# src/cart.js 의 total(items, options) 구현 — 상품 검증·병합, 쿠폰, 골드 회원 할인, 배송비

## 목표
TASK.md 의 규칙대로 `total(items, options)` 가 `{ subtotal, discount, shipping, total }` (모두 원 단위 정수)를 돌려주고, 잘못된 입력에는 정해진 오류(TypeError / RangeError)를 던진다. 규칙과 예외마다 `node:test` 테스트가 있다.

## 범위 밖
- `Number.MAX_SAFE_INTEGER` 를 넘는 금액 검출 (TASK.md 에 없음)
- `options` 가 `null` 일 때의 동작 (TASK.md 는 "생략"만 말함, 테스트하지 않음)
- 통화 포맷, 반올림 정책 변경, 쿠폰 중복 사용 제한 등 TASK.md 에 없는 기능
- `src/cart.js` 외 소스 파일 추가, 외부 패키지, package.json 수정

## 바꿀 파일
- `src/cart.js` — 스텁을 실제 구현으로 바꾼다. `module.exports = { total }` 유지. 헬퍼는 같은 파일 안에서만, 필요할 때만.
- `test/cart.test.js` — 새로. `node:test` + `node:assert/strict`. **테스트 이름은 반드시 `C<n>: ` 접두어로 시작** (예: `test('C3: price 음수면 RangeError', …)`). verify 명령이 `--test-name-pattern='C3:'` 로 기준별로 골라 돌린다. `describe` 를 쓰지 말고 최상위 `test` 로 둔다 (이름 필터가 확실히 먹도록).

## 수용 기준
각 기준의 확인 명령은 `spec.json` 의 `verify` (해당 접두어 테스트가 1개 이상 통과하고 실패 0).

1. C1 — `items` 가 배열이 아니면 (undefined, null, `{}`, `'a'`) TypeError. 배열 원소가 객체가 아니면 (null, 숫자) TypeError.
2. C2 — `sku` 가 빈 문자열이거나 문자열이 아니면 (없음, 숫자, null) TypeError.
3. C3 — `price` 가 0 이상 정수가 아니면 (-1, 1.5, NaN, Infinity, `'100'`, 없음) RangeError. `price: 0` 은 허용.
4. C4 — `qty` 가 1 이상 정수가 아니면 (0, -1, 1.5, `'2'`, 없음) RangeError.
5. C5 — 같은 sku 여러 줄은 수량 합산 (`[{a,1000,1},{a,1000,2}]` → subtotal 3000). 같은 sku 다른 price → RangeError.
6. C6 — subtotal = Σ price×qty. 빈 배열 → `{0,0,0,0}`.
7. C7 — percent `rate` 가 1~50 정수가 아니면 (0, 51, 10.5, 없음) RangeError, 1·50 허용. 여러 장이면 최대 rate 한 장만 (10%·20% → 20% 만).
8. C8 — percent 할인 = `subtotal×rate/100` 의 10원 미만 버림. 예: 12,345 × 10% → 1,230.
9. C9 — fixed `amount` 가 1 이상 정수가 아니면 (0, -1, 1.5, 없음) RangeError. 여러 장 합산, percent 뒤에 적용.
10. C10 — 쿠폰 할인 합계 ≤ subtotal. 예: subtotal 5,000, fixed 10,000 → discount 5,000, total = 0 + shipping.
11. C11 — freeship 이 있으면 할인 뒤 금액이 50,000 미만이어도 shipping 0.
12. C12 — 쿠폰 type 이 셋 중 아니면 (없음, `'bogus'`) TypeError, 쿠폰이 객체가 아니면 (null, 문자열) TypeError, `options.coupons` 가 배열 아닌 값이면 TypeError.
13. C13 — member `'gold'` 면 쿠폰 뒤 남은 금액의 3% 를 1원 미만 버림해 추가 할인. 예: 남은 금액 10,001 → 300. `'silver'`, `'GOLD'`, 없음 → 0.
14. C14 — shipping: subtotal−discount ≥ 50,000 → 0, 아니면 3,000. 경계: 정확히 50,000 → 0, 49,999 → 3,000. 할인 뒤 기준: subtotal 50,000 + fixed 1 → 3,000.
15. C15 — discount = 쿠폰 + 회원, total = subtotal − discount + shipping, 네 값 모두 `Number.isInteger`. 복합 예시 하나로 고정값 비교. 예: items `[{a,10000,3},{b,4500,1}]` (subtotal 34,500), coupons percent 10 (→3,450) + fixed 1,000 + fixed 500 (쿠폰 4,950, 남은 29,550), gold (886.5→886) → discount 5,836, 남은 28,664 → shipping 3,000 → total 31,664.
16. C16 — `total(items)` 과 `total(items, {})` 는 할인 없이 계산.
17. C17 — `node --check src/cart.js && npm test` 통과.

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 모든 규칙·예외(C1~C16)가 각각 `C<n>:` 테스트로 확인되고 통과한다. 오류는 종류(TypeError/RangeError)까지 `assert.throws(fn, TypeError)` 처럼 구분해 확인한다. 기준 하나라도 테스트가 없거나 오류 종류를 안 가르면 감점.
- 경계 처리 (25): 빈 배열, price 0, qty 0·음수·소수, rate 0/1/50/51, amount 0, 배송비 49,999/50,000, 쿠폰이 subtotal 초과, NaN·Infinity·문자열 숫자, 큰 금액(예: price 10,000,000 × qty 1,000)에서 정수 결과.
- 단순성 (15): 함수 하나 + 꼭 필요한 작은 헬퍼. 클래스·설정 객체·미사용 분기·TASK.md 에 없는 옵션 없음. 부동소수 대신 정수 연산.

## 위험
- `--test-name-pattern` 이 아무것도 못 맞추면 node 가 exit 0 → verify 는 `# pass N≥1` 도 확인한다. 테스트 이름 접두어(`C1:`)를 빼먹으면 해당 기준은 실패로 잡힌다.
- percent 계산 `subtotal*rate/100` 의 부동소수 오차 → `Math.floor(subtotal * rate / 1000) * 10` 처럼 정수에서 바로 버림.
- gold 3%: `Math.floor(remaining * 3 / 100)`.
- 검증을 계산 도중에 섞으면 "안 쓰이는 쿠폰"의 오류가 누락될 수 있다 → 모든 쿠폰을 먼저 검증.

## 열린 질문
- 배열 원소가 객체가 아닐 때(null, 숫자) 오류 종류? — TypeError — TASK.md 가 "형식이 틀린 것"(배열 아님, sku 타입)은 TypeError, "값 범위"는 RangeError 로 나눔.
- `options.coupons` 가 배열이 아닐 때? — TypeError — items 비배열이 TypeError 인 것과 같은 규칙.
- 쿠폰이 객체가 아닐 때(null, 문자열)? — TypeError — "그 밖의 type 은 TypeError" 의 연장.
- 여러 오류가 동시에 있을 때 어느 것을 던지나? — 상품을 줄 순서대로 sku→price→qty 검사, 병합 시 가격 충돌, 그다음 쿠폰을 순서대로 검사. 먼저 걸린 것을 던진다 — TASK.md 의 기술 순서. 테스트는 오류가 하나뿐인 입력만 쓴다.
- 쓰이지 않는 percent 쿠폰(최대가 아닌 것)도 검증하나? — 예, 모든 쿠폰을 검증 — "rate 는 1~50 정수 (아니면 RangeError)" 가 쿠폰 단위 규칙.
- 빈 items + 쿠폰? — 쿠폰 검증은 하고 결과는 전부 0 — 쿠폰 상한이 subtotal(0), 빈 items 면 배송비 0.
- member 대소문자? — `'gold'` 만 정확히 일치 — "다른 값은 추가 할인 없음".
- `options.coupons` 가 `undefined` 면 빈 배열 — TASK.md 명시. `null` 은 배열이 아니므로 TypeError.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- 비객체 상품 원소 → TypeError.
- `options.coupons` 가 `undefined` 외의 비배열(null 포함) → TypeError.
- 비객체 쿠폰 → TypeError.
- 검증은 계산 전에 전부: 상품 줄 순서(sku→price→qty→가격 충돌), 그다음 쿠폰 순서. 안 쓰이는 percent 쿠폰도 검증.
- 빈 items 에 쿠폰이 붙어도 결과는 `{0,0,0,0}` (쿠폰 형식이 틀리면 오류).
- member 는 정확히 `'gold'` 일 때만 할인.
- 금액 상한(안전 정수 초과) 검사는 하지 않음.
- `options` 가 `null` 인 경우는 정하지 않음 (테스트하지 않음).
