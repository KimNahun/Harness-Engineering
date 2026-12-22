'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { nextRun } = require(path.join(process.env.TARGET || process.cwd(), 'src', 'cron.js'));

const at = (s) => new Date(s);
const iso = (d) => d.toISOString();
const n = (e, f) => iso(nextRun(e, at(f)));

test('매분: 같은 분은 제외하고 다음 분', () => assert.strictEqual(n('* * * * *', '2026-03-01T10:15:30Z'), '2026-03-01T10:16:00.000Z'));
test('정각', () => assert.strictEqual(n('0 * * * *', '2026-03-01T10:00:00Z'), '2026-03-01T11:00:00.000Z'));
test('시·분 지정, 다음 날로 넘어감', () => assert.strictEqual(n('30 9 * * *', '2026-03-01T09:30:00Z'), '2026-03-02T09:30:00.000Z'));
test('간격 */15', () => assert.strictEqual(n('*/15 * * * *', '2026-03-01T10:46:00Z'), '2026-03-01T11:00:00.000Z'));
test('범위 간격 10-30/10', () => assert.strictEqual(n('10-30/10 * * * *', '2026-03-01T10:21:00Z'), '2026-03-01T10:30:00.000Z'));
test('목록에 범위·간격 섞기', () => assert.strictEqual(n('0 1-3,20-22/2 * * *', '2026-03-01T03:00:00Z'), '2026-03-01T20:00:00.000Z'));
test('월 이름·대소문자', () => assert.strictEqual(n('0 0 1 jun *', '2026-03-01T00:00:00Z'), '2026-06-01T00:00:00.000Z'));
test('요일 이름, 7 은 일요일', () => {
  assert.strictEqual(n('0 12 * * MON', '2026-03-01T00:00:00Z'), '2026-03-02T12:00:00.000Z');
  assert.strictEqual(n('0 12 * * 7', '2026-03-02T00:00:00Z'), '2026-03-08T12:00:00.000Z');
});
test('일과 요일이 둘 다 있으면 OR', () => assert.strictEqual(n('0 0 13 * FRI', '2026-03-01T00:00:00Z'), '2026-03-06T00:00:00.000Z'));
test('일만 있으면 일만 본다', () => assert.strictEqual(n('0 0 13 * *', '2026-03-01T00:00:00Z'), '2026-03-13T00:00:00.000Z'));
test('31일은 없는 달을 건너뛴다', () => assert.strictEqual(n('0 0 31 * *', '2026-04-01T00:00:00Z'), '2026-05-31T00:00:00.000Z'));
test('2월 29일은 윤년까지', () => assert.strictEqual(n('0 0 29 2 *', '2026-03-01T00:00:00Z'), '2028-02-29T00:00:00.000Z'));
test('연말 넘어가기', () => assert.strictEqual(n('0 0 1 1 *', '2026-12-31T23:59:00Z'), '2027-01-01T00:00:00.000Z'));
test('영원히 안 오는 식 → RangeError', () => assert.throws(() => nextRun('0 0 30 2 *', at('2026-01-01T00:00:00Z')), RangeError));
test('잘못된 식 → RangeError', () => {
  for (const e of ['* * * *', '60 * * * *', '* 24 * * *', '* * 0 * *', '* * * 13 *', '5-1 * * * *', '*/0 * * * *', '* * * FOO *', '* * * * 8']) {
    assert.throws(() => nextRun(e, at('2026-01-01T00:00:00Z')), RangeError, e);
  }
});
test('잘못된 from → TypeError', () => {
  assert.throws(() => nextRun('* * * * *', 'now'), TypeError);
  assert.throws(() => nextRun('* * * * *', new Date('x')), TypeError);
});
