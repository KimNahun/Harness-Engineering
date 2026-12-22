'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { sum, mean, parseAmount } = require(path.join(process.env.TARGET || process.cwd(), 'src', 'stats.js'));
const MAX = Number.MAX_SAFE_INTEGER;

test('sum 기본', () => {
  assert.strictEqual(sum([1, 2, 3]), 6);
  assert.strictEqual(sum([]), 0);
  assert.strictEqual(sum([-5, 5]), 0);
});
test('sum 원소 검사', () => {
  for (const x of [1.5, NaN, Infinity, '1', null, MAX + 1]) assert.throws(() => sum([1, x]), RangeError, String(x));
  assert.throws(() => sum('123'), TypeError);
  assert.throws(() => sum(null), TypeError);
});
test('sum 결과 넘침', () => {
  assert.throws(() => sum([MAX, 1]), RangeError);
  assert.throws(() => sum([-MAX, -1]), RangeError);
});
test('sum 중간값 넘침 (결과는 범위 안이어도)', () => {
  assert.throws(() => sum([MAX, 1, -1]), RangeError);
  assert.throws(() => sum([-MAX, -2, 5]), RangeError);
});
test('sum 범위 끝은 허용', () => assert.strictEqual(sum([MAX - 1, 1]), MAX));
test('mean 내림', () => {
  assert.strictEqual(mean([1, 2]), 1);
  assert.strictEqual(mean([-1, -2]), -2);
  assert.strictEqual(mean([-3, 0]), -2);
  assert.strictEqual(mean([4]), 4);
});
test('mean 빈 배열', () => assert.throws(() => mean([]), RangeError));
test('mean 도 같은 규칙', () => {
  assert.throws(() => mean([MAX, MAX]), RangeError);
  assert.throws(() => mean([1, 2.5]), RangeError);
  assert.throws(() => mean('12'), TypeError);
});
test('parseAmount 기본', () => {
  assert.strictEqual(parseAmount('1,234,567원'), 1234567);
  assert.strictEqual(parseAmount('1234'), 1234);
  assert.strictEqual(parseAmount('-1,234'), -1234);
  assert.strictEqual(parseAmount('0'), 0);
  assert.strictEqual(parseAmount('0원'), 0);
  assert.strictEqual(parseAmount('999'), 999);
});
test('parseAmount 쉼표 자리', () => {
  for (const s of ['12,34', '1,2345', ',123', '1,234,', '1,,234', '1234,567']) assert.throws(() => parseAmount(s), TypeError, s);
});
test('parseAmount 형식', () => {
  for (const s of ['0123', '-0', ' 1', '1 원', '+1', '1원원', '1.5', '', '원', '--1', null, 1]) assert.throws(() => parseAmount(s), TypeError, String(s));
});
test('parseAmount 범위', () => {
  assert.strictEqual(parseAmount('9,007,199,254,740,991'), MAX);
  assert.throws(() => parseAmount('9,007,199,254,740,992'), RangeError);
  assert.throws(() => parseAmount('-99999999999999999999원'), RangeError);
});
