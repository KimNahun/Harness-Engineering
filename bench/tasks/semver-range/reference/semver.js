'use strict';
const NUM = '(0|[1-9]\\d*)';
const PRE_ID = '(?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*)';
const VER = new RegExp(`^v?${NUM}\\.${NUM}\\.${NUM}(?:-(${PRE_ID}(?:\\.${PRE_ID})*))?(?:\\+([0-9a-zA-Z-]+(?:\\.[0-9a-zA-Z-]+)*))?$`);
function parse(v) {
  if (typeof v !== 'string') throw new TypeError('version must be string');
  const m = VER.exec(v);
  if (!m) throw new TypeError(`invalid version: ${v}`);
  return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4] ? m[4].split('.') : [] };
}
const isNum = (s) => /^\d+$/.test(s);
function cmpPre(a, b) {
  if (!a.length && !b.length) return 0;
  if (!a.length) return 1;
  if (!b.length) return -1;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i >= a.length) return -1;
    if (i >= b.length) return 1;
    const x = a[i], y = b[i];
    if (x === y) continue;
    const nx = isNum(x), ny = isNum(y);
    if (nx && ny) return +x < +y ? -1 : 1;
    if (nx) return -1;
    if (ny) return 1;
    return x < y ? -1 : 1;
  }
  return 0;
}
function cmp(a, b) {
  for (const k of ['major', 'minor', 'patch']) if (a[k] !== b[k]) return a[k] < b[k] ? -1 : 1;
  return cmpPre(a.pre, b.pre);
}
function compare(a, b) { return cmp(parse(a), parse(b)); }
const OPS = { '=': (c) => c === 0, '>': (c) => c > 0, '>=': (c) => c >= 0, '<': (c) => c < 0, '<=': (c) => c <= 0 };
function expand(tok) {
  if (tok === '*' || tok === 'x' || tok === 'X') return [];
  let m = /^(\^|~)(.+)$/.exec(tok);
  if (m) {
    const v = parse(m[2]);
    let hi;
    if (m[1] === '~') hi = { major: v.major, minor: v.minor + 1, patch: 0, pre: [] };
    else if (v.major > 0) hi = { major: v.major + 1, minor: 0, patch: 0, pre: [] };
    else if (v.minor > 0) hi = { major: 0, minor: v.minor + 1, patch: 0, pre: [] };
    else hi = { major: 0, minor: 0, patch: v.patch + 1, pre: [] };
    return [['>=', v], ['<', hi]];
  }
  m = /^(0|[1-9]\d*)\.(?:[xX*])(?:\.[xX*])?$/.exec(tok);
  if (m) return [['>=', { major: +m[1], minor: 0, patch: 0, pre: [] }], ['<', { major: +m[1] + 1, minor: 0, patch: 0, pre: [] }]];
  m = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.[xX*]$/.exec(tok);
  if (m) return [['>=', { major: +m[1], minor: +m[2], patch: 0, pre: [] }], ['<', { major: +m[1], minor: +m[2] + 1, patch: 0, pre: [] }]];
  m = /^(>=|<=|>|<|=)?(.+)$/.exec(tok);
  return [[m[1] || '=', parse(m[2])]];
}
function satisfies(version, range) {
  const v = parse(version);
  if (typeof range !== 'string') throw new TypeError('range must be string');
  const sets = range.split('||').map((s) => s.trim());
  const parsed = sets.map((s) => (s === '' ? [] : s.split(/\s+/).flatMap(expand)));
  return parsed.some((set) => {
    if (!set.every(([op, c]) => OPS[op](cmp(v, c)))) return false;
    if (!v.pre.length) return true;
    return set.some(([, c]) => c.pre.length && c.major === v.major && c.minor === v.minor && c.patch === v.patch);
  });
}
module.exports = { compare, satisfies };
