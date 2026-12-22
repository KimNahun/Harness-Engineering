'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { compare, satisfies } = require(path.join(process.env.TARGET || process.cwd(), 'src', 'semver.js'));

test('기본 비교', () => {
  assert.strictEqual(compare('1.2.3', '1.2.4'), -1);
  assert.strictEqual(compare('2.0.0', '1.9.9'), 1);
  assert.strictEqual(compare('1.2.3', '1.2.3'), 0);
});
test('숫자로 비교 (문자열 아님)', () => assert.strictEqual(compare('1.10.0', '1.9.0'), 1));
test('v 접두와 빌드 무시', () => assert.strictEqual(compare('v1.2.3+build.5', '1.2.3+other'), 0));
test('프리릴리스 < 정식', () => assert.strictEqual(compare('1.0.0-alpha', '1.0.0'), -1));
test('프리릴리스 순서 (SemVer 예시 사슬)', () => {
  const order = ['1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta', '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0'];
  for (let i = 0; i < order.length - 1; i++) assert.strictEqual(compare(order[i], order[i + 1]), -1, `${order[i]} < ${order[i + 1]}`);
});
test('잘못된 버전 → TypeError', () => {
  for (const v of ['1.2', '01.2.3', '1.2.3-01', '1.2.3-', 'a.b.c', '1.2.3.4', '']) assert.throws(() => compare(v, '1.0.0'), TypeError, v);
});
test('정확·비교식', () => {
  assert.strictEqual(satisfies('1.2.3', '1.2.3'), true);
  assert.strictEqual(satisfies('1.2.3', '=1.2.3'), true);
  assert.strictEqual(satisfies('1.2.4', '>1.2.3'), true);
  assert.strictEqual(satisfies('1.2.3', '<1.2.3'), false);
  assert.strictEqual(satisfies('1.2.3', '<=1.2.3'), true);
});
test('AND 와 OR', () => {
  assert.strictEqual(satisfies('1.5.0', '>=1.2.0 <2.0.0'), true);
  assert.strictEqual(satisfies('2.0.0', '>=1.2.0 <2.0.0'), false);
  assert.strictEqual(satisfies('3.1.0', '<1.0.0 || >=3.0.0'), true);
});
test('^ 범위', () => {
  assert.strictEqual(satisfies('1.9.9', '^1.2.3'), true);
  assert.strictEqual(satisfies('2.0.0', '^1.2.3'), false);
  assert.strictEqual(satisfies('0.2.9', '^0.2.3'), true);
  assert.strictEqual(satisfies('0.3.0', '^0.2.3'), false);
  assert.strictEqual(satisfies('0.0.3', '^0.0.3'), true);
  assert.strictEqual(satisfies('0.0.4', '^0.0.3'), false);
});
test('~ 범위', () => {
  assert.strictEqual(satisfies('1.2.9', '~1.2.3'), true);
  assert.strictEqual(satisfies('1.3.0', '~1.2.3'), false);
});
test('x 범위', () => {
  assert.strictEqual(satisfies('9.9.9', '*'), true);
  assert.strictEqual(satisfies('9.9.9', ''), true);
  assert.strictEqual(satisfies('1.9.0', '1.x'), true);
  assert.strictEqual(satisfies('2.0.0', '1.x'), false);
  assert.strictEqual(satisfies('1.2.7', '1.2.x'), true);
  assert.strictEqual(satisfies('1.3.0', '1.2.x'), false);
});
test('프리릴리스는 같은 튜플의 프리릴리스 비교식이 있을 때만', () => {
  assert.strictEqual(satisfies('1.2.3-beta.2', '>=1.2.3-beta.1'), true);
  assert.strictEqual(satisfies('1.2.3-beta.2', '>=1.2.0'), false);
  assert.strictEqual(satisfies('1.2.4-beta.1', '>=1.2.3-beta.1'), false);
  assert.strictEqual(satisfies('1.2.3-beta.2', '>=1.2.3-beta.1 <1.2.4'), true);
  assert.strictEqual(satisfies('1.2.3-beta', '*'), false);
});
test('OR 의 다른 묶음에 있는 프리릴리스 비교식은 소용없다', () => {
  assert.strictEqual(satisfies('1.2.3-beta.2', '>=1.0.0 || =1.0.0-rc.1'), false);
});
test('잘못된 범위 → TypeError', () => {
  for (const r of ['>=1.2', '^x', '>>1.2.3', '1.2.3.4']) assert.throws(() => satisfies('1.2.3', r), TypeError, r);
});
