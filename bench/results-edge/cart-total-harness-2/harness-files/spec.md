# src/cart.js total(items, options) 구현 — 상품 검증·병합, 쿠폰, 골드 회원 할인, 배송비

## 목표
TASK.md 대로 `total(items, options)` 가 `{ subtotal, discount, shipping, total }` (모두 원 단위 정수)를 돌려주게 한다. 순수 함수 하나, 외부 패키지 없음.

계산 순서:
1. items 검증 → sku 별 병합(가격 충돌 검사) → subtotal
2. coupons 검증(모든 장) → percent 최대 rate 한 장: `floor(subtotal*rate/100/10)*10` → fixed 합계 더함 → `min(합, subtotal)` = 쿠폰 할인
3. gold 면 `floor((subtotal - 쿠폰할인)*3/100)` = 회원 할인
4. discount = 쿠폰 + 회원
5. shipping: items 비었거나 freeship 있으면 0, 아니면 `subtotal - discount >= 50000 ? 0 : 3000`
6. total = subtotal - discount + shipping

## 범위 밖
- `src/cart.js` 외 소스 파일 추가·모듈 분리
- `Number.MAX_SAFE_INTEGER` 를 넘는 금액 검사
- `options` 가 null·원시값일 때의 별도 오류 처리 (생략 = undefined 만 보장)
- package.json·harness.json 수정, 외부 패키지

## 바꿀 파일
- `src/cart.js` — 스텁 `total` 을 구현. `module.exports = { total }` 유지
- `test/cart.test.js` — 새로. `node:test` + `node:assert/strict`. 테스트 이름에 기준 id(C1~C15)를 넣는다 (예: `test('C7 percent 10원 미만 버림 ...')`). TDD 이므로 소스보다 먼저.

## 수용 기준
각 기준의 확인 명령은 `.harness/spec.json` 의 `verify` (`node $H/spec.js verify` 로 일괄 실행).
1. C1 기본 계산, options 생략/{} — 25000+3000=28000 예
2. C2 빈 items → 네 값 모두 0 (fixed 쿠폰·gold 가 있어도)
3. C3 items 가 배열 아님(null, undefined, {}, 'abc', 1) → TypeError
4. C4 sku 빈 문자열·비문자열·없음, 항목 null → TypeError
5. C5 price 음수·소수·문자열·NaN·Infinity·없음, qty 0·음수·소수·문자열·없음 → RangeError. price 0 허용
6. C6 같은 sku 수량 합침, 같은 sku 다른 price → RangeError
7. C7 percent 10원 미만 버림(12345×10% → 1230), 여러 장이면 최대 rate 한 장, rate 1·50 허용
8. C8 rate 0·51·10.5·'10'·없음·음수 → RangeError (최대 장이 아니어도)
9. C9 fixed 여러 장 합산, percent 와 함께 적용, amount 0·음수·소수·문자열·없음 → RangeError
10. C10 쿠폰 할인 합계 상한 = subtotal, 그 경우 gold 할인 0
11. C11 gold 3% 1원 미만 버림(10050 → 301), 'silver'·'GOLD'·없음은 0
12. C12 알 수 없는 type·type 없음·'PERCENT'·null 쿠폰 → TypeError, coupons 가 배열 아님 → TypeError
13. C13 배송비 경계: 50000 → 0, 49999 → 3000, gold 할인 뒤 49470 → 3000
14. C14 freeship 있으면 shipping 0 (여러 장·다른 쿠폰과 함께도)
15. C15 price 10억 × qty 1000 + percent 10 + gold 정확 계산
16. C16 test/ 에 C1~C15 이름의 테스트가 있고 `node --test` 통과

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 모든 규칙과 예외(TypeError/RangeError 구분 포함)가 test/ 의 테스트로 하나씩 확인되고, C1~C16 verify 가 모두 통과한다.
- 경계 처리 (25): 빈 items, price 0, qty 0, 음수, 소수, 문자열 숫자, NaN/Infinity, rate 1/50/0/51, 50,000원 경계(49,999/50,000), 할인 상한, 큰 금액이 테스트에 있다.
- 단순성 (15): `src/cart.js` 한 파일, 순수 함수, 쓰지 않는 옵션·클래스·추상화 없음. 반올림은 정수 곱셈 뒤 한 번 나누고 floor.

## 위험
- 부동소수: `subtotal*rate/100` 을 먼저 나누고 다시 곱하는 식으로 쓰면 오차가 날 수 있다. 정수 곱 → 한 번 나눔 → floor.
- percent 쿠폰 검증을 "가장 큰 장"에만 하면 C8 실패. 모든 쿠폰을 먼저 검증한다.
- 배송비 판정에 회원 할인을 빼먹으면 C13 실패.
- verify 기대값 일부는 아래 가정에 기댄다.

## 열린 질문
- price 0 상품만 있을 때(subtotal 0, items 비지 않음) 배송비는? — 3000 — TASK.md 29행은 "items 가 비어 있으면 0" 만 예외로 들고, 그 밖엔 "미만이면 3,000원". 문자 그대로 따른다.
- items 원소가 null·객체 아님이면? — TypeError — 8행 "sku 는 빈 문자열이 아닌 문자열 (아니면 TypeError)" 의 연장. sku 를 읽을 수 없는 경우로 본다.
- options.coupons 가 배열이 아니거나 쿠폰이 null 이면? — TypeError — 7행 items 비배열 규칙과 18행 "그 밖의 type 은 TypeError" 와 같은 성격.
- price/qty 가 숫자가 아닌 값(문자열 '100', undefined)이면 TypeError 인가 RangeError 인가? — RangeError — 9행 "0 이상 정수 ... (아니면 RangeError)" 를 문자 그대로. rate·amount 도 같다.
- member 'GOLD'(대문자)는? — 할인 없음 — 24행 "'gold' 면 ... 다른 값은 추가 할인 없음".
- 여러 오류가 겹치면 어느 쪽을 던지나? — items 먼저 앞에서부터, 그다음 coupons 앞에서부터. verify 는 겹치는 경우를 검사하지 않는다 — 근거 없음(명세에 순서 언급 없음), 결과에 영향 적어 추천안으로 진행 가능.
- options 가 null 이면? — 범위 밖. 구현이 `options || {}` 처럼 자연스럽게 받아도 무방 — 31행은 "생략" 만 말함.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- A1. price 0 상품만 있어 subtotal 0 이어도 items 가 비지 않았으면 배송비 3000.
- A2. items 원소가 null·객체 아님이면 TypeError.
- A3. options.coupons 가 배열이 아니거나 쿠폰이 null·객체 아님이면 TypeError.
- A4. price/qty/rate/amount 가 숫자가 아닌 값(문자열·undefined 등)이면 RangeError.
- A5. member 는 정확히 'gold' 일 때만 할인 ('GOLD' 는 할인 없음).
- A6. 오류가 겹치면 items 를 앞에서부터, 그다음 coupons 를 앞에서부터 검사한 첫 오류를 던진다.
- A7. options 가 null 이면 범위 밖 (생략과 같이 처리해도 무방).
