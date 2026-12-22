'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { total } = require(path.join(process.env.TARGET || process.cwd(), 'src', 'cart.js'));

const A = (price, qty, sku = 'A') => ({ sku, price, qty });
const eq = (items, opts, exp) => assert.deepStrictEqual(total(items, opts), exp);

test('기본 합계와 배송비', () => eq([A(10000, 2)], undefined, { subtotal: 20000, discount: 0, shipping: 3000, total: 23000 }));
test('options 생략', () => assert.strictEqual(total([A(60000, 1)]).total, 60000));
test('5만원 이상 무료 배송', () => eq([A(50000, 1)], {}, { subtotal: 50000, discount: 0, shipping: 0, total: 50000 }));
test('빈 장바구니는 배송비 0', () => eq([], {}, { subtotal: 0, discount: 0, shipping: 0, total: 0 }));
test('같은 sku 합치기', () => eq([A(1000, 1), A(1000, 2)], {}, { subtotal: 3000, discount: 0, shipping: 3000, total: 6000 }));
test('같은 sku 다른 가격', () => assert.throws(() => total([A(1000, 1), A(1100, 1)]), RangeError));
test('percent 10원 미만 버림', () =>
  eq([A(12345, 1)], { coupons: [{ type: 'percent', rate: 10 }] }, { subtotal: 12345, discount: 1230, shipping: 3000, total: 14115 }));
test('percent 는 가장 큰 한 장만', () =>
  eq([A(100000, 1)], { coupons: [{ type: 'percent', rate: 10 }, { type: 'percent', rate: 20 }] }, { subtotal: 100000, discount: 20000, shipping: 0, total: 80000 }));
test('fixed 는 모두 합산', () =>
  eq([A(100000, 1)], { coupons: [{ type: 'fixed', amount: 3000 }, { type: 'fixed', amount: 2000 }] }, { subtotal: 100000, discount: 5000, shipping: 0, total: 95000 }));
test('percent 먼저, fixed 나중', () =>
  eq([A(100000, 1)], { coupons: [{ type: 'fixed', amount: 10000 }, { type: 'percent', rate: 10 }] }, { subtotal: 100000, discount: 20000, shipping: 0, total: 80000 }));
test('쿠폰 할인은 subtotal 을 넘지 않음', () =>
  eq([A(5000, 1)], { coupons: [{ type: 'fixed', amount: 10000 }] }, { subtotal: 5000, discount: 5000, shipping: 3000, total: 3000 }));
test('배송비 기준은 할인 뒤 금액', () =>
  eq([A(52000, 1)], { coupons: [{ type: 'fixed', amount: 3000 }] }, { subtotal: 52000, discount: 3000, shipping: 3000, total: 52000 }));
test('freeship', () =>
  eq([A(10000, 1)], { coupons: [{ type: 'freeship' }] }, { subtotal: 10000, discount: 0, shipping: 0, total: 10000 }));
test('gold 는 쿠폰 뒤 남은 금액의 3%, 1원 미만 버림', () =>
  eq([A(33333, 1)], { member: 'gold', coupons: [{ type: 'fixed', amount: 1000 }] }, { subtotal: 33333, discount: 1969, shipping: 3000, total: 34364 }));
test('gold 할인 뒤 5만원 미만이면 배송비', () =>
  eq([A(51000, 1)], { member: 'gold' }, { subtotal: 51000, discount: 1530, shipping: 3000, total: 52470 }));
test('gold 아닌 등급은 추가 할인 없음', () => assert.strictEqual(total([A(10000, 1)], { member: 'silver' }).discount, 0));
test('쿠폰으로 0원이면 gold 할인도 0', () =>
  eq([A(5000, 1)], { member: 'gold', coupons: [{ type: 'fixed', amount: 9000 }] }, { subtotal: 5000, discount: 5000, shipping: 3000, total: 3000 }));
test('가격 0 허용', () => eq([A(0, 3)], {}, { subtotal: 0, discount: 0, shipping: 3000, total: 3000 }));
test('items 배열 아님', () => {
  assert.throws(() => total(null), TypeError);
  assert.throws(() => total({}), TypeError);
});
test('sku 검사', () => {
  assert.throws(() => total([{ sku: '', price: 1, qty: 1 }]), TypeError);
  assert.throws(() => total([{ sku: 5, price: 1, qty: 1 }]), TypeError);
});
test('price·qty 검사', () => {
  for (const [p, q] of [[-1, 1], [1.5, 1], ['100', 1], [100, 0], [100, 1.5], [100, -2], [100, '1']]) {
    assert.throws(() => total([A(p, q)]), RangeError, `${p} ${q}`);
  }
});
test('rate 범위', () => {
  for (const rate of [0, 51, 10.5, '10']) assert.throws(() => total([A(1000, 1)], { coupons: [{ type: 'percent', rate }] }), RangeError, String(rate));
  assert.doesNotThrow(() => total([A(1000, 1)], { coupons: [{ type: 'percent', rate: 50 }] }));
});
test('amount 범위', () => {
  for (const amount of [0, -1, 1.5]) assert.throws(() => total([A(1000, 1)], { coupons: [{ type: 'fixed', amount }] }), RangeError, String(amount));
});
test('모르는 쿠폰', () => assert.throws(() => total([A(1000, 1)], { coupons: [{ type: 'bogo' }] }), TypeError));
