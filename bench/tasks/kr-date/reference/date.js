'use strict';

const RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const leap = (y) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
const dim = (y, m) => [31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const pad = (n, w) => String(n).padStart(w, '0');

function parse(s) {
  if (typeof s !== 'string') throw new TypeError('string expected');
  const r = RE.exec(s);
  if (!r) throw new TypeError(`bad format: ${s}`);
  const [y, m, d] = [Number(r[1]), Number(r[2]), Number(r[3])];
  if (y < 1 || m < 1 || m > 12 || d < 1 || d > dim(y, m)) throw new RangeError(`no such date: ${s}`);
  return { y, m, d };
}

function toDays({ y, m, d }) {
  const p = y - 1;
  let n = p * 365 + Math.floor(p / 4) - Math.floor(p / 100) + Math.floor(p / 400);
  for (let i = 1; i < m; i++) n += dim(y, i);
  return n + d - 1;
}

function fromDays(n) {
  if (n < 0) throw new RangeError('before 0001-01-01');
  let y = Math.floor(n / 365.2425) + 1;
  while (toDays({ y, m: 1, d: 1 }) > n) y--;
  while (toDays({ y: y + 1, m: 1, d: 1 }) <= n) y++;
  if (y > 9999) throw new RangeError('after 9999-12-31');
  let r = n - toDays({ y, m: 1, d: 1 });
  let m = 1;
  while (r >= dim(y, m)) r -= dim(y, m++);
  return `${pad(y, 4)}-${pad(m, 2)}-${pad(r + 1, 2)}`;
}

function addDays(s, n) {
  if (!Number.isInteger(n)) throw new TypeError('integer expected');
  return fromDays(toDays(parse(s)) + n);
}

const diff = (a, b) => toDays(parse(b)) - toDays(parse(a));

function range(spec) {
  if (typeof spec !== 'string') throw new TypeError('string expected');
  const parts = spec.split('..');
  if (parts.length !== 2) throw new TypeError(`bad range: ${spec}`);
  const [a, b] = parts.map((p) => toDays(parse(p)));
  if (a > b) throw new RangeError('reversed');
  if (b - a + 1 > 366) throw new RangeError('too long');
  const out = [];
  for (let n = a; n <= b; n++) out.push(fromDays(n));
  return out;
}

module.exports = { parse, addDays, diff, range };
