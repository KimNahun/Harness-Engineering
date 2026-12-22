'use strict';

const AREA = /^0(3[1-3]|4[1-4]|5[1-5]|6[1-4])/;

function normalize(input) {
  if (typeof input !== 'string') throw new TypeError('string expected');
  let s = input.replace(/[\s\-.()]/g, '');
  let intl = false;
  if (s.startsWith('+82')) {
    intl = true;
    s = s.slice(3);
    if (s.startsWith('0')) s = s.slice(1);
    s = '0' + s;
  }
  if (!/^\d+$/.test(s)) throw new TypeError(`invalid: ${input}`);
  const n = s.length;
  const bad = () => new TypeError(`invalid: ${input}`);
  const fmt = (a, b) => `${s.slice(0, a)}-${s.slice(a, a + b)}-${s.slice(a + b)}`;
  if (/^(15|16|18)/.test(s)) {
    if (intl || n !== 8) throw bad();
    return `${s.slice(0, 4)}-${s.slice(4)}`;
  }
  if (s.startsWith('010') || s.startsWith('070')) {
    if (n !== 11) throw bad();
    return fmt(3, 4);
  }
  if (/^01[16789]/.test(s) || AREA.test(s)) {
    if (n === 10) return fmt(3, 3);
    if (n === 11) return fmt(3, 4);
    throw bad();
  }
  if (s.startsWith('02')) {
    if (n === 9) return fmt(2, 3);
    if (n === 10) return fmt(2, 4);
    throw bad();
  }
  throw bad();
}

module.exports = { normalize };
