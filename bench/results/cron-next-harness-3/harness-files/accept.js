'use strict';
// 수용 기준 확인 스크립트 (planner 작성). 사용: node .harness/accept.js C1
// 통과하면 exit 0, 실패하면 assert 예외로 exit 1. 생성 단계에서 고치지 않는다.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const { nextRun } = require(path.join(ROOT, 'src', 'cron.js'));

const at = (iso) => new Date(iso);
function eq(expr, fromIso, expectedIso) {
  const r = nextRun(expr, at(fromIso));
  assert.ok(r instanceof Date, `${expr} @ ${fromIso}: Date 가 아님`);
  assert.equal(r.toISOString(), expectedIso, `${JSON.stringify(expr)} @ ${fromIso}`);
}
function throwsKind(fn, Kind, label) {
  assert.throws(fn, (e) => e instanceof Kind, `${label}: ${Kind.name} 가 아님`);
}
const range = (expr) => throwsKind(() => nextRun(expr, at('2024-01-01T00:00:00Z')), RangeError, JSON.stringify(expr));

const checks = {
  // 기본: from 보다 뒤, 같은 분 제외, 초·밀리초 0, from 변경 없음
  C1() {
    eq('* * * * *', '2024-01-01T00:00:00.000Z', '2024-01-01T00:01:00.000Z');
    eq('* * * * *', '2024-01-01T00:00:30.500Z', '2024-01-01T00:01:00.000Z');
    eq('* * * * *', '2024-01-01T00:00:59.999Z', '2024-01-01T00:01:00.000Z');
    const from = at('2024-01-01T00:00:30.500Z');
    const r = nextRun('* * * * *', from);
    assert.equal(r.getUTCSeconds(), 0);
    assert.equal(r.getUTCMilliseconds(), 0);
    assert.equal(from.toISOString(), '2024-01-01T00:00:30.500Z', 'from 이 바뀌면 안 됨');
    assert.notEqual(r, from);
  },
  // 고정 시각, 날짜·연도 넘김, UTC 기준 (TZ 환경변수와 무관)
  C2() {
    eq('30 14 * * *', '2024-01-01T15:00:00Z', '2024-01-02T14:30:00.000Z');
    eq('30 14 * * *', '2024-01-01T14:29:59Z', '2024-01-01T14:30:00.000Z');
    eq('30 14 * * *', '2024-01-01T14:30:00Z', '2024-01-02T14:30:00.000Z');
    eq('0 0 1 1 *', '2024-12-31T23:59:00Z', '2025-01-01T00:00:00.000Z');
  },
  // 범위·목록·간격
  C3() {
    eq('*/15 * * * *', '2024-01-01T00:46:00Z', '2024-01-01T01:00:00.000Z');
    eq('10-20/3 * * * *', '2024-01-01T00:10:00Z', '2024-01-01T00:13:00.000Z');
    eq('10-20/3 * * * *', '2024-01-01T00:19:00Z', '2024-01-01T01:10:00.000Z');
    eq('0 */6 * * *', '2024-01-01T00:00:00Z', '2024-01-01T06:00:00.000Z');
    eq('1-5,10,20-30/5 * * * *', '2024-01-01T00:01:00Z', '2024-01-01T00:02:00.000Z');
    eq('1-5,10,20-30/5 * * * *', '2024-01-01T00:05:00Z', '2024-01-01T00:10:00.000Z');
    eq('1-5,10,20-30/5 * * * *', '2024-01-01T00:10:00Z', '2024-01-01T00:20:00.000Z');
    eq('1-5,10,20-30/5 * * * *', '2024-01-01T00:25:00Z', '2024-01-01T00:30:00.000Z');
    eq('1-5,10,20-30/5 * * * *', '2024-01-01T00:30:00Z', '2024-01-01T01:01:00.000Z');
    eq('5-5 * * * *', '2024-01-01T00:00:00Z', '2024-01-01T00:05:00.000Z');
    eq('*/100 * * * *', '2024-01-01T00:00:00Z', '2024-01-01T01:00:00.000Z');
  },
  // 월 이름 (대소문자 무관, 범위 안에서도)
  C4() {
    eq('0 0 1 jan *', '2024-03-01T00:00:00Z', '2025-01-01T00:00:00.000Z');
    eq('0 0 1 JAN *', '2024-03-01T00:00:00Z', '2025-01-01T00:00:00.000Z');
    eq('0 0 1 Mar-May *', '2024-05-01T00:00:00Z', '2025-03-01T00:00:00.000Z');
    eq('0 0 1 dec *', '2024-01-01T00:00:00Z', '2024-12-01T00:00:00.000Z');
  },
  // 요일: 0·7 = 일요일, 이름 (대소문자 무관), 범위 (2024-01-01 은 월요일)
  C5() {
    eq('0 0 * * 0', '2024-01-01T00:00:00Z', '2024-01-07T00:00:00.000Z');
    eq('0 0 * * 7', '2024-01-01T00:00:00Z', '2024-01-07T00:00:00.000Z');
    eq('0 0 * * sun', '2024-01-01T00:00:00Z', '2024-01-07T00:00:00.000Z');
    eq('0 0 * * SuN', '2024-01-01T00:00:00Z', '2024-01-07T00:00:00.000Z');
    eq('0 0 * * FRI', '2024-01-01T00:00:00Z', '2024-01-05T00:00:00.000Z');
    eq('0 12 * * mon', '2024-01-01T12:00:00Z', '2024-01-08T12:00:00.000Z');
    eq('0 0 * * 6-7', '2024-01-01T00:00:00Z', '2024-01-06T00:00:00.000Z');
    eq('0 0 * * 6-7', '2024-01-06T00:00:00Z', '2024-01-07T00:00:00.000Z');
  },
  // 일과 요일 둘 다 * 아님 → OR (2024-01-13 은 토요일)
  C6() {
    eq('0 0 13 * 5', '2024-01-01T00:00:00Z', '2024-01-05T00:00:00.000Z');
    eq('0 0 13 * 5', '2024-01-05T00:00:00Z', '2024-01-12T00:00:00.000Z');
    eq('0 0 13 * 5', '2024-01-12T00:00:00Z', '2024-01-13T00:00:00.000Z');
  },
  // 일·요일 중 하나가 * 면 다른 쪽만 본다
  C7() {
    eq('0 0 13 * *', '2024-01-01T00:00:00Z', '2024-01-13T00:00:00.000Z');
    eq('0 0 * * 5', '2024-01-01T00:00:00Z', '2024-01-05T00:00:00.000Z');
    eq('0 0 * 2 5', '2024-01-01T00:00:00Z', '2024-02-02T00:00:00.000Z');
    eq('0 0 13 2 *', '2024-01-01T00:00:00Z', '2024-02-13T00:00:00.000Z');
  },
  // 없는 날짜는 건너뛴다 (윤년 2월 29일 포함)
  C8() {
    eq('0 0 31 * *', '2024-01-31T00:00:00Z', '2024-03-31T00:00:00.000Z');
    eq('0 0 29 2 *', '2024-03-01T00:00:00Z', '2028-02-29T00:00:00.000Z');
    eq('0 0 30 * *', '2023-01-30T00:00:00Z', '2023-03-30T00:00:00.000Z');
  },
  // 영원히 안 오는 식 → RangeError, 빨리 끝난다
  C9() {
    const t = Date.now();
    range('0 0 30 2 *');
    range('0 0 31 4 *');
    range('0 0 31 2,4,6,9,11 *');
    range('0 0 30-31 2 *');
    assert.ok(Date.now() - t < 2000, `너무 느림: ${Date.now() - t}ms`);
  },
  // 잘못된 식 → RangeError
  C10() {
    [
      '', '* * * *', '* * * * * *',
      '60 * * * *', '* 24 * * *', '* * 0 * *', '* * 32 * *', '* * * 0 *', '* * * 13 *', '* * * * 8',
      '-1 * * * *', '99999999999 * * * *',
      '5-1 * * * *', '* * * DEC-JAN *',
      '*/0 * * * *', '1-5/0 * * * *', '*/x * * * *', '*/1.5 * * * *', '*/ * * * *',
      '* * * FOO *', '* * * * XYZ', 'MON * * * *', '* * * JAN-FOO *',
      '1,,2 * * * *', 'x * * * *', '1.5 * * * *',
    ].forEach(range);
  },
  // from 이 올바른 Date 가 아니면 TypeError
  C11() {
    for (const bad of [undefined, null, '2024-01-01T00:00:00Z', 1704067200000, {}, new Date(NaN)]) {
      throwsKind(() => nextRun('* * * * *', bad), TypeError, `from=${String(bad)}`);
    }
  },
  // 칸 사이 공백 여러 개·앞뒤 공백 허용 (가정)
  C12() {
    eq(' 0  0 * *  * ', '2024-01-01T00:00:00Z', '2024-01-02T00:00:00.000Z');
  },
  // 테스트: test/ 에 node:test, 기준 C1~C12 이름 표시, 외부 패키지 없음
  C13() {
    const dir = path.join(ROOT, 'test');
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
    assert.ok(files.length > 0, 'test/ 에 .js 테스트 없음');
    const all = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
    assert.match(all, /require\(['"]node:test['"]\)|from ['"]node:test['"]/, 'node:test 를 쓰지 않음');
    for (let i = 1; i <= 12; i++) assert.match(all, new RegExp(`C${i}\\b`), `테스트에 C${i} 표시 없음`);
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    for (const k of ['dependencies', 'devDependencies']) {
      assert.ok(!pkg[k] || Object.keys(pkg[k]).length === 0, `package.json ${k} 가 비어 있지 않음`);
    }
    const src = fs.readFileSync(path.join(ROOT, 'src', 'cron.js'), 'utf8');
    for (const m of src.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)) {
      assert.ok(m[1].startsWith('node:') || m[1].startsWith('.'), `외부 모듈 require: ${m[1]}`);
    }
  },
};

const id = process.argv[2];
if (!checks[id]) {
  console.error(`모르는 기준: ${id}`);
  process.exit(2);
}
checks[id]();
console.log(`ok ${id}`);
