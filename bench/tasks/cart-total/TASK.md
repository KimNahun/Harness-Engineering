# 주문 금액 계산

`src/cart.js` 의 `total(items, options)` 를 구현한다. `{ subtotal, discount, shipping, total }` 을 돌려준다. 금액은 모두 원 단위 정수.

## 상품

- `items` 는 `{ sku, price, qty }` 배열. 배열이 아니면 `TypeError`
- `sku` 는 빈 문자열이 아닌 문자열 (아니면 `TypeError`)
- `price` 는 0 이상 정수, `qty` 는 1 이상 정수 (아니면 `RangeError`)
- 같은 `sku` 가 여러 줄이면 수량을 합친다. 같은 `sku` 인데 `price` 가 다르면 `RangeError`
- `subtotal` = Σ `price × qty`

## 쿠폰 (`options.coupons`, 없으면 빈 배열)

- `{ type: 'percent', rate }`: `rate` 는 1~50 정수 (아니면 `RangeError`). 여러 장이면 `rate` 가 가장 큰 한 장만 쓴다
- `{ type: 'fixed', amount }`: `amount` 는 1 이상 정수 (아니면 `RangeError`). 여러 장이면 모두 쓴다
- `{ type: 'freeship' }`: 배송비 0
- 그 밖의 `type` 은 `TypeError`
- 순서: percent 먼저 (`subtotal × rate / 100`, 10원 미만 버림), 그다음 fixed 합계
- 쿠폰 할인 합계는 `subtotal` 을 넘지 않는다

## 회원 (`options.member`)

- `'gold'` 면 쿠폰 할인 뒤 남은 금액의 3% 를 더 할인한다 (1원 미만 버림). 다른 값이나 없음은 추가 할인 없음

## 합계

- `discount` = 쿠폰 할인 + 회원 할인
- 배송비: `subtotal − discount` 가 50,000원 이상이면 0, 미만이면 3,000원. freeship 쿠폰이 있거나 `items` 가 비어 있으면 0
- `total` = `subtotal − discount + shipping`
- `options` 는 생략할 수 있다

## 테스트

`test/` 에 `node:test` 로 작성하고 `npm test` 로 돈다.
