'use strict';
// 숨긴 채점 테스트. 실행 디렉터리에 나중에 복사되어 src/allocate.js 를 채점한다.
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { allocate } = require(path.join(process.env.TARGET || process.cwd(), 'src', 'allocate.js'));

const sum = (a) => a.reduce((x, y) => x + y, 0);

test('기본: 100 을 1:1:1', () => assert.deepStrictEqual(allocate(100, [1, 1, 1]), [34, 33, 33]));
test('합이 정확하다', () => assert.strictEqual(sum(allocate(1000, [3, 7, 11])), 1000));
test('소수 부분이 큰 쪽이 먼저 받는다', () => assert.deepStrictEqual(allocate(10, [1, 2, 3]), [2, 3, 5]));
test('소수 부분이 같으면 앞쪽 먼저', () => assert.deepStrictEqual(allocate(5, [1, 1]), [3, 2]));
test('음수 total 은 음의 무한대 쪽 내림', () => assert.deepStrictEqual(allocate(-5, [1, 1]), [-2, -3]));
test('음수 total 합', () => assert.strictEqual(sum(allocate(-1001, [1, 2, 4])), -1001));
test('비율 0 은 0 을 받는다', () => assert.deepStrictEqual(allocate(7, [0, 1, 1]), [0, 4, 3]));
test('total 0', () => assert.deepStrictEqual(allocate(0, [1, 2]), [0, 0]));
test('소수 비율', () => assert.deepStrictEqual(allocate(100, [0.5, 0.25, 0.25]), [50, 25, 25]));
test('빈 비율 → RangeError', () => assert.throws(() => allocate(10, []), RangeError));
test('음수 비율 → RangeError', () => assert.throws(() => allocate(10, [1, -1]), RangeError));
test('비율 합 0 → RangeError', () => assert.throws(() => allocate(10, [0, 0]), RangeError));
test('정수 아닌 total → RangeError', () => assert.throws(() => allocate(10.5, [1]), RangeError));
test('NaN·Infinity 비율 → RangeError', () => {
  assert.throws(() => allocate(10, [1, NaN]), RangeError);
  assert.throws(() => allocate(10, [1, Infinity]), RangeError);
});
test('입력을 바꾸지 않는다', () => {
  const r = [3, 1];
  allocate(10, r);
  assert.deepStrictEqual(r, [3, 1]);
});
test('큰 금액에서도 합이 맞다', () => {
  const t = Number.MAX_SAFE_INTEGER;
  const out = allocate(t, [1, 1, 1]);
  assert.strictEqual(BigInt(out[0]) + BigInt(out[1]) + BigInt(out[2]), BigInt(t));
});
