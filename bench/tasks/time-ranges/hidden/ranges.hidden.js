'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { mergeRanges } = require(path.join(process.env.TARGET || process.cwd(), 'src', 'ranges.js'));

test('겹치는 구간 합치기', () => assert.deepStrictEqual(mergeRanges(['09:00-12:00', '11:00-13:00']), ['09:00-13:00']));
test('맞닿은 구간 합치기', () => assert.deepStrictEqual(mergeRanges(['09:00-10:00', '10:00-11:00']), ['09:00-11:00']));
test('떨어진 구간은 그대로, 정렬', () => assert.deepStrictEqual(mergeRanges(['14:00-15:00', '09:00-10:00']), ['09:00-10:00', '14:00-15:00']));
test('포함된 구간', () => assert.deepStrictEqual(mergeRanges(['09:00-18:00', '10:00-11:00']), ['09:00-18:00']));
test('자정을 넘는 구간 나누기', () => assert.deepStrictEqual(mergeRanges(['22:00-02:00']), ['00:00-02:00', '22:00-24:00']));
test('자정 넘는 구간과 아침 구간 합치기', () => assert.deepStrictEqual(mergeRanges(['22:00-02:00', '01:00-03:00']), ['00:00-03:00', '22:00-24:00']));
test('끝이 00:00 이면 자정까지', () => assert.deepStrictEqual(mergeRanges(['20:00-00:00']), ['20:00-24:00']));
test('24:00 끝 허용', () => assert.deepStrictEqual(mergeRanges(['23:00-24:00', '00:00-01:00']), ['00:00-01:00', '23:00-24:00']));
test('빈 배열', () => assert.deepStrictEqual(mergeRanges([]), []));
test('형식 오류 → RangeError', () => {
  for (const s of ['9:00-10:00', '09:00~10:00', '0900-1000', '09:00-10:00 ']) assert.throws(() => mergeRanges([s]), RangeError, s);
});
test('시·분 범위 오류 → RangeError', () => {
  for (const s of ['25:00-26:00', '09:60-10:00', '24:00-01:00', '23:00-24:30']) assert.throws(() => mergeRanges([s]), RangeError, s);
});
test('시작=끝 → RangeError', () => assert.throws(() => mergeRanges(['10:00-10:00']), RangeError));
test('입력을 바꾸지 않는다', () => {
  const r = ['11:00-12:00', '09:00-10:00'];
  mergeRanges(r);
  assert.deepStrictEqual(r, ['11:00-12:00', '09:00-10:00']);
});
test('여러 구간 사슬 합치기', () => assert.deepStrictEqual(mergeRanges(['13:00-14:00', '09:00-10:30', '10:30-12:00', '11:59-13:00']), ['09:00-14:00']));
