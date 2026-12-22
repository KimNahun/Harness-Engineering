'use strict';

// 참고 구현: 숨긴 테스트가 맞는지 확인하는 용도. 에이전트에게 주지 않는다.
function allocate(total, ratios) {
  if (!Number.isInteger(total)) throw new RangeError('total must be an integer');
  if (!Array.isArray(ratios) || ratios.length === 0) throw new RangeError('ratios must be non-empty');
  for (const r of ratios) {
    if (typeof r !== 'number' || !Number.isFinite(r) || r < 0) throw new RangeError('bad ratio');
  }
  const sum = ratios.reduce((a, b) => a + b, 0);
  if (sum === 0) throw new RangeError('ratio sum is zero');
  const T = BigInt(total);
  // 비율을 정수로 맞춰 BigInt 로 정확히 계산
  const scale = 10 ** Math.max(...ratios.map((r) => (String(r).split('.')[1] || '').length));
  const R = ratios.map((r) => BigInt(Math.round(r * scale)));
  const S = R.reduce((a, b) => a + b, 0n);
  const floorDiv = (a, b) => {
    const q = a / b;
    return (a % b !== 0n && (a < 0n) !== (b < 0n)) ? q - 1n : q;
  };
  const shares = R.map((r) => floorDiv(T * r, S));
  const rems = R.map((r, i) => ({ i, rem: T * r - shares[i] * S, zero: r === 0n }));
  let left = T - shares.reduce((a, b) => a + b, 0n);
  const order = rems.filter((x) => !x.zero).sort((a, b) => (b.rem > a.rem ? 1 : b.rem < a.rem ? -1 : a.i - b.i));
  for (let k = 0; left > 0n; k = (k + 1) % order.length, left--) shares[order[k].i] += 1n;
  return shares.map(Number);
}

module.exports = { allocate };
