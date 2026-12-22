'use strict';

function total(items, options = {}) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  const opts = options || {};
  const lines = new Map();
  for (const it of items) {
    if (!it || typeof it.sku !== 'string' || it.sku === '') throw new TypeError('bad sku');
    if (!Number.isInteger(it.price) || it.price < 0) throw new RangeError('bad price');
    if (!Number.isInteger(it.qty) || it.qty < 1) throw new RangeError('bad qty');
    const m = lines.get(it.sku);
    if (m) {
      if (m.price !== it.price) throw new RangeError('price mismatch');
      m.qty += it.qty;
    } else lines.set(it.sku, { price: it.price, qty: it.qty });
  }
  let subtotal = 0;
  for (const { price, qty } of lines.values()) subtotal += price * qty;

  let rate = 0;
  let fixed = 0;
  let freeship = false;
  for (const c of opts.coupons || []) {
    if (c.type === 'percent') {
      if (!Number.isInteger(c.rate) || c.rate < 1 || c.rate > 50) throw new RangeError('bad rate');
      rate = Math.max(rate, c.rate);
    } else if (c.type === 'fixed') {
      if (!Number.isInteger(c.amount) || c.amount < 1) throw new RangeError('bad amount');
      fixed += c.amount;
    } else if (c.type === 'freeship') freeship = true;
    else throw new TypeError('bad coupon');
  }
  let discount = Math.min(Math.floor((subtotal * rate) / 1000) * 10 + fixed, subtotal);
  if (opts.member === 'gold') discount += Math.floor(((subtotal - discount) * 3) / 100);
  const after = subtotal - discount;
  const shipping = lines.size === 0 || freeship || after >= 50000 ? 0 : 3000;
  return { subtotal, discount, shipping, total: after + shipping };
}

module.exports = { total };
