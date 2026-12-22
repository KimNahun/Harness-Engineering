# 지도

## 관련 파일
- `src/cart.js:3` — `total(items, options)` 스텁 (`throw new Error('not implemented')`), `module.exports = { total }`. 구현 대상은 이 파일 하나.
- `TASK.md` — 요구사항 원문.
- `harness.json` — source `src/`, tests `test/`, tdd true, test `node --test`, build `node --check src/*.js`.

## 흐름
호출자 → total → 입력 검증(items 배열, sku, price/qty, sku 병합·가격 충돌) → subtotal → 쿠폰(percent 최대 1장, fixed 합계, freeship) → gold 3% → discount → 배송비 → `{ subtotal, discount, shipping, total }`. 순수 함수.

## 재사용할 것
- 없음. `src/` 에 cart.js 하나뿐.

## 테스트
- 없음. `test/` 에 `.gitkeep` 만 있다.
