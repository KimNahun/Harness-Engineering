'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { parse, addDays, diff, range } = require(path.join(process.env.TARGET || process.cwd(), 'src', 'date.js'));

test('parse', () => assert.deepStrictEqual(parse('2026-03-05'), { y: 2026, m: 3, d: 5 }));
test('형식 오류는 TypeError', () => {
  for (const s of ['2026-3-05', '2026/03/05', ' 2026-03-05', '26-03-05', '2026-03-05T00', '', null, 20260305]) assert.throws(() => parse(s), TypeError, String(s));
});
test('없는 날짜는 RangeError', () => {
  for (const s of ['2026-02-29', '2026-02-30', '2026-13-01', '2026-00-10', '2026-04-31', '0000-01-01']) assert.throws(() => parse(s), RangeError, s);
});
test('윤년 규칙', () => {
  assert.deepStrictEqual(parse('2000-02-29'), { y: 2000, m: 2, d: 29 });
  assert.deepStrictEqual(parse('2024-02-29'), { y: 2024, m: 2, d: 29 });
  assert.throws(() => parse('1900-02-29'), RangeError);
  assert.throws(() => parse('2100-02-29'), RangeError);
});
test('addDays 기본·월·연 넘김', () => {
  assert.strictEqual(addDays('2026-01-31', 1), '2026-02-01');
  assert.strictEqual(addDays('2026-12-31', 1), '2027-01-01');
  assert.strictEqual(addDays('2024-02-28', 1), '2024-02-29');
  assert.strictEqual(addDays('2100-02-28', 1), '2100-03-01');
  assert.strictEqual(addDays('2026-03-01', -1), '2026-02-28');
  assert.strictEqual(addDays('2026-03-05', 0), '2026-03-05');
});
test('addDays 큰 값', () => assert.strictEqual(addDays('2000-01-01', 36525), '2100-01-01'));
test('100년 미만 연도', () => {
  assert.strictEqual(addDays('0099-12-31', 1), '0100-01-01');
  assert.strictEqual(addDays('0001-01-01', 59), '0001-03-01');
  assert.strictEqual(addDays('0004-02-28', 1), '0004-02-29');
  assert.deepStrictEqual(range('0050-12-30..0051-01-01'), ['0050-12-30', '0050-12-31', '0051-01-01']);
});
test('결과가 범위 밖이면 RangeError', () => {
  assert.throws(() => addDays('0001-01-01', -1), RangeError);
  assert.throws(() => addDays('9999-12-31', 1), RangeError);
});
test('addDays n 검사', () => {
  for (const n of [1.5, '1', NaN, null]) assert.throws(() => addDays('2026-01-01', n), TypeError, String(n));
});
test('addDays 입력 날짜도 검사', () => assert.throws(() => addDays('2026-02-30', 1), RangeError));
test('diff', () => {
  assert.strictEqual(diff('2026-01-01', '2026-03-01'), 59);
  assert.strictEqual(diff('2026-03-01', '2026-01-01'), -59);
  assert.strictEqual(diff('2023-12-31', '2025-01-01'), 367);
  assert.strictEqual(diff('0001-01-01', '9999-12-31'), 3652058);
});
test('diff 입력 검사', () => {
  assert.throws(() => diff('2026-01-01', '2026-02-29'), RangeError);
  assert.throws(() => diff('2026-1-01', '2026-02-01'), TypeError);
});
test('range', () => assert.deepStrictEqual(range('2026-02-27..2026-03-02'), ['2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02']));
test('range 한 날', () => assert.deepStrictEqual(range('2026-05-05..2026-05-05'), ['2026-05-05']));
test('range 양끝 날짜 검사', () => {
  assert.throws(() => range('2026-02-01..2026-02-30'), RangeError);
  assert.throws(() => range('2026-2-01..2026-02-03'), TypeError);
});
test('range 순서·길이', () => {
  assert.throws(() => range('2026-03-02..2026-03-01'), RangeError);
  assert.strictEqual(range('2024-01-01..2024-12-31').length, 366);
  assert.throws(() => range('2026-01-01..2027-01-02'), RangeError);
});
test('range 구분자', () => {
  for (const s of ['2026-01-01', '2026-01-01..2026-01-02..2026-01-03', '2026-01-01 .. 2026-01-02', '2026-01-01~2026-01-02', null]) assert.throws(() => range(s), TypeError, String(s));
});
