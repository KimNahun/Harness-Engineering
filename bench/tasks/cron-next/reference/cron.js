'use strict';
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
function field(s, lo, hi, names, base) {
  const set = new Set();
  const val = (t) => {
    if (/^\d+$/.test(t)) { const n = +t; if (n < lo || n > hi) throw new RangeError(`out of range: ${t}`); return n; }
    const i = names ? names.indexOf(t.toUpperCase()) : -1;
    if (i < 0) throw new RangeError(`bad value: ${t}`);
    return i + base;
  };
  for (const part of s.split(',')) {
    const [r, stepS, extra] = part.split('/');
    if (extra !== undefined) throw new RangeError('bad step');
    let step = 1;
    if (stepS !== undefined) { if (!/^\d+$/.test(stepS) || +stepS === 0) throw new RangeError('bad step'); step = +stepS; }
    let a, b;
    if (r === '*') { a = lo; b = hi; }
    else if (r.includes('-')) { const [x, y, z] = r.split('-'); if (z !== undefined) throw new RangeError('bad range'); a = val(x); b = val(y); if (a > b) throw new RangeError('range start > end'); }
    else { a = val(r); b = stepS !== undefined ? hi : a; }
    for (let v = a; v <= b; v += step) set.add(v);
  }
  return set;
}
function nextRun(expr, from) {
  if (!(from instanceof Date) || isNaN(from.getTime())) throw new TypeError('from must be a valid Date');
  const f = String(expr).trim().split(/\s+/);
  if (f.length !== 5) throw new RangeError('need 5 fields');
  const min = field(f[0], 0, 59), hr = field(f[1], 0, 23), dom = field(f[2], 1, 31);
  const mon = field(f[3], 1, 12, MON, 1), dowRaw = field(f[4], 0, 7, DOW, 0);
  const dow = new Set([...dowRaw].map((d) => d % 7));
  const domStar = f[2] === '*', dowStar = f[4] === '*';
  const dayOk = (d) => {
    const a = dom.has(d.getUTCDate()), b = dow.has(d.getUTCDay());
    if (domStar && dowStar) return true;
    if (domStar) return b;
    if (dowStar) return a;
    return a || b;
  };
  const t = new Date(Math.floor(from.getTime() / 60000) * 60000 + 60000);
  // 날짜 단위로 최대 28년(요일·윤년 주기)을 본다
  const day = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
  for (let i = 0; i < 366 * 28; i++, day.setUTCDate(day.getUTCDate() + 1)) {
    if (!mon.has(day.getUTCMonth() + 1) || !dayOk(day)) continue;
    for (const h of [...hr].sort((x, y) => x - y)) for (const m of [...min].sort((x, y) => x - y)) {
      const c = new Date(day.getTime() + h * 3600000 + m * 60000);
      if (c >= t) return c;
    }
  }
  throw new RangeError('never matches');
}
module.exports = { nextRun };
