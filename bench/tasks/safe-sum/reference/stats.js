'use strict';

const safe = (x) => {
  if (!Number.isSafeInteger(x)) throw new RangeError(`out of safe range: ${x}`);
  return x;
};

function sum(list) {
  if (!Array.isArray(list)) throw new TypeError('array expected');
  let s = 0;
  for (const x of list) s = safe(s + safe(x));
  return s;
}

function mean(list) {
  if (!Array.isArray(list)) throw new TypeError('array expected');
  if (list.length === 0) throw new RangeError('empty');
  return safe(Math.floor(sum(list) / list.length));
}

const AMOUNT = /^(-?)(0|[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)원?$/;

function parseAmount(s) {
  if (typeof s !== 'string') throw new TypeError('string expected');
  const r = AMOUNT.exec(s);
  if (!r || (r[1] && r[2] === '0')) throw new TypeError(`bad amount: ${s}`);
  const n = Number(r[2].replace(/,/g, ''));
  return safe(r[1] ? -n : n);
}

module.exports = { sum, mean, parseAmount };
