# map

## 관련 파일
- `src/cart.js:3` — `total(items, options)` 스텁 (`throw new Error('not implemented')`), `module.exports = { total }`. 유일한 구현 대상.
- `TASK.md` — 요구사항 원문 (상품 검증, 쿠폰, 회원 할인, 합계·배송비).
- `harness.json` — tdd: true, test = `node --test`, build = `node --check src/*.js`, source = src/, tests = test/.
- `package.json` — `"test": "node --test"`.

## 흐름
입력 → 검증 (items 배열 → sku → price/qty → 같은 sku 병합·가격 충돌) → subtotal → 쿠폰 (percent 최대 rate 1장, 10원 미만 버림 → fixed 합계, subtotal 상한) → gold 3% (1원 미만 버림) → discount → 배송비 (freeship/빈 items → 0, subtotal−discount ≥ 50,000 → 0, 아니면 3,000) → `{ subtotal, discount, shipping, total }`

## 재사용할 것
- 없음. src/ 에는 cart.js 뿐.

## 테스트
- 없음 (test/.gitkeep 만). 새 테스트는 test/ 아래 node --test 기본 패턴(예: test/cart.test.js).
