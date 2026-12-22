## 바꾼 파일
- src/cart.js — total(items, options) 구현 (검증·병합, 쿠폰, gold 할인, 배송비). A1~A7 따름

## 수용 기준 확인
1. C1~C15 통과 — spec.js verify 15/16
2. C16 실패 — test/cart.test.js 'C5 qty 오류는 RangeError' 한 건만 실패 (아래 남긴 것)

## 실행한 명령
$ node --check src/cart.js → 통과
$ node --test → 테스트 1건 실패 (C5 qty)
$ node .claude/hooks/lib/spec.js verify → 15/16

## 남긴 것
- 테스트 결함 의심: test 40~43행 `one(100, q)` 는 `one = (price, qty = 1)` 기본값 때문에 q=undefined 가 1 로 치환되어 RangeError 가 날 수 없다. 구현으로 통과시킬 수 없고 테스트는 잠겨 있어 고치지 않음. 수정안: undefined 케이스를 `[{ sku:'A', price:100 }]` 로 직접 검사. qty 없음은 구현에서 RangeError 로 던진다.
