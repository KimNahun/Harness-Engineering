# src/cart.js 의 total(items, options) 구현 — 상품 합계·쿠폰·회원 할인·배송비

## 목표
TASK.md 의 규칙대로 `total(items, options)` 가 `{ subtotal, discount, shipping, total }` (원 단위 정수) 를 돌려주고, 잘못된 입력에는 정해진 오류(TypeError / RangeError)를 던진다.

계산 순서:
1. 입력 검증 (items, 각 항목, 쿠폰 전부)
2. subtotal = Σ price×qty (같은 sku 는 수량 합산, price 가 다르면 RangeError)
3. 쿠폰 할인 = percent(최대 rate 한 장, `Math.floor(subtotal*rate/1000)*10`) + fixed 합계, 상한 subtotal
4. gold 할인 = `Math.floor((subtotal − 쿠폰할인) * 3 / 100)`
5. discount = 쿠폰 + gold
6. shipping = items 비었거나 freeship 이면 0, 아니면 (subtotal − discount ≥ 50000 ? 0 : 3000)
7. total = subtotal − discount + shipping

## 범위 밖
- 쿠폰 유효기간·최소 주문 금액·중복 사용 제한
- gold 외 회원 등급
- 금액 포맷팅
- 파일 분리·외부 패키지

## 바꿀 파일
- src/cart.js — 스텁을 구현으로 교체. CommonJS, `'use strict'`, `module.exports = { total }` 유지
- test/cart.test.js — 새로. `node:test` + `node:assert/strict`. **테스트 이름은 `C<n>: …` 로 시작** (verify 가 이름 패턴으로 고른다)

## 수용 기준
각 기준의 확인 방법: `node --test --test-reporter=tap --test-name-pattern='C<n>:'` 실행 결과가 exit 0 이고 `# pass` 가 1 이상 (spec.json 의 verify).

1. C1 반환 모양·subtotal·같은 sku 수량 합산. 예: A 10000×2 + B 5000×1 → `{25000, 0, 3000, 28000}`
2. C2 items 비배열 (undefined, null, {}, 'x') → TypeError
3. C3 sku 없음/''/숫자 → TypeError, 항목이 null·숫자 → TypeError
4. C4 price -1/1.5/'100'/NaN/없음 → RangeError, qty 0/-1/1.5/없음 → RangeError, price 0 허용
5. C5 같은 sku 다른 price (떨어진 줄 포함) → RangeError
6. C6 percent rate 0/51/10.5/'10'/없음 → RangeError, 1·50 허용; 여러 장이면 최대만; 10원 미만 버림 (12345×15% → 1850)
7. C7 fixed amount 0/-1/1.5/없음 → RangeError; 여러 장 합산; percent 뒤 적용 (20000, percent 10 + fixed 1000 → 3000)
8. C8 freeship → shipping 0 (50000 미만이어도)
9. C9 알 수 없는 type·type 없음 → TypeError; coupons 없으면 빈 배열
10. C10 쿠폰 할인 상한 subtotal (10000, fixed 8000+5000 → discount 10000, shipping 3000, total 3000)
11. C11 gold 3% 1원 미만 버림, 쿠폰 뒤 남은 금액 기준 (20000, percent 10 + fixed 1000 + gold → 3510; 10001 gold → 300); 'silver'·'GOLD'·없음 → 추가 할인 없음
12. C12 배송비 경계: 50000 → 0, 49999 → 3000, 52000 − fixed 3000 → 3000 (할인 후 금액 기준), items [] → 0 / total 0
13. C13 options 생략 가능, total = subtotal − discount + shipping, 모든 값 정수
14. C14 `node --check src/*.js && npm test` 통과

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 규칙·예외 각각이 C1~C13 테스트 중 하나 이상으로 확인되고 모두 통과한다. 위 예시 숫자가 그대로 나온다.
- 경계 처리 (25): 빈 items, price 0, qty 0, 음수, 소수, 문자열 숫자, NaN, rate 1/50/0/51, 50000/49999 경계, 할인이 subtotal 을 넘는 경우, 큰 금액(예: price 1e9 × qty 1000) 에서도 정수 결과.
- 단순성 (15): src/cart.js 한 파일, 헬퍼는 검증용 최소한. 쓰지 않는 옵션·클래스·설정 없음. 오류 메시지는 자유지만 오류 종류는 정확히.

## 위험
- `--test-name-pattern` 이 아무것도 안 맞으면 exit 0 이 되므로 verify 는 `# pass ≥1` 도 본다. 테스트 이름 규칙(`C<n>:`)을 어기면 기준이 실패한다. `C1:` 패턴은 `C10:` 과 겹치지 않는다.
- percent 를 부동소수로 계산하면 버림이 틀릴 수 있다 — 정수 연산 권장.
- TDD: 테스트 먼저(RED) 쓰고, 그 뒤 테스트를 고치면 훅이 막는다. 예시 숫자를 테스트 쓸 때 정확히 넣는다.

## 열린 질문
- coupons 가 배열이 아니거나 쿠폰이 객체가 아니면? — TypeError — items 비배열 TypeError 규칙과 일관
- options 가 null 이면? — 다루지 않음(테스트 안 함), `options = {}` 기본 매개변수 — TASK 는 "생략할 수 있다" 만 말함
- 한 항목에 여러 오류가 겹치면 어느 오류? — 항목마다 sku → price → qty 순서 검사, 테스트에는 오류를 하나씩만 넣음 — 근거 없음(순서 미지정). 테스트가 순서에 의존하지 않으므로 사용자에게 묻지 않고 진행 가능
- items 가 비었는데 쿠폰이 있으면? — 쿠폰은 검증(잘못되면 오류), 할인 0, shipping 0 — subtotal 0 이면 상한 규칙으로 할인 0, TASK "items 가 비어 있으면 0"

## 가정 (오케스트레이터가 추천안으로 정한 것)
- A1. options.coupons 가 배열이 아니거나 쿠폰이 객체가 아니면 TypeError (items 규칙과 일관)
- A2. options 가 null 인 경우는 다루지 않음. 기본 매개변수 `options = {}`
- A3. 한 항목에 오류가 겹치면 sku → price → qty 순으로 검사. 테스트는 오류 하나씩만 넣음
- A4. items 가 비었어도 쿠폰은 검증한다. 할인 0, shipping 0
