'use strict';
// spec.json 수용 기준 확인용. 사용: node .harness/checks/allocate.js C1
// 테스트 스위트(test/)와 별개인 독립 확인. 통과면 exit 0.

const assert = require('node:assert/strict');
const path = require('node:path');
const { allocate } = require(path.join(__dirname, '..', '..', 'src', 'allocate.js'));

const MAX = Number.MAX_SAFE_INTEGER;

// TASK.md 규칙을 BigInt 로 그대로 옮긴 기준 구현 (정수 비율 전용).
function ref(total, ratios) {
  const T = BigInt(total);
  const R = ratios.map((r) => BigInt(r));
  const S = R.reduce((a, b) => a + b, 0n);
  const floorDiv = (n, d) => {
    const q = n / d;
    return n % d !== 0n && n < 0n ? q - 1n : q;
  };
  const base = R.map((r) => floorDiv(T * r, S));
  const frac = R.map((r, i) => T * r - base[i] * S); // 버린 소수 부분 * S, 0..S-1
  let left = T - base.reduce((a, b) => a + b, 0n);
  const order = R.map((_, i) => i).sort((a, b) => (frac[b] > frac[a] ? 1 : frac[b] < frac[a] ? -1 : a - b));
  for (const i of order) {
    if (left === 0n) break;
    base[i] += 1n;
    left -= 1n;
  }
  return base.map((x) => Number(x));
}

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sum(xs) {
  return xs.reduce((a, b) => a + BigInt(b), 0n);
}

const eq = (total, ratios, expected) => assert.deepStrictEqual(allocate(total, ratios), expected, `allocate(${total}, [${ratios}])`);

const checks = {
  // 기본 분배와 합 보존
  C1() {
    eq(100, [1, 1, 1], [34, 33, 33]);
    eq(7, [1], [7]);
    eq(0, [1, 2], [0, 0]);
    eq(10, [1, 2, 3], [2, 3, 5]);
    const r = allocate(1000, [2, 3, 5, 7]);
    assert.ok(Array.isArray(r) && r.length === 4);
    assert.equal(sum(r), 1000n);
    r.forEach((x) => assert.ok(Number.isInteger(x) && typeof x === 'number'));
  },
  // 남은 금액은 버린 소수 부분이 큰 순서로
  C2() {
    eq(10, [3, 1, 3], [4, 2, 4]);
    eq(10, [1, 2, 3], [2, 3, 5]);
    eq(100, [3, 3, 1], [43, 43, 14]);
  },
  // 소수 부분이 같으면 앞쪽 먼저
  C3() {
    eq(5, [1, 1], [3, 2]);
    eq(2, [1, 1, 1], [1, 1, 0]);
    eq(-5, [1, 1], [-2, -3]);
  },
  // 음수 total: 음의 무한대 쪽 내림
  C4() {
    eq(-5, [1, 1], [-2, -3]);
    eq(-10, [1, 2, 3], [-2, -3, -5]);
    eq(-1, [1, 1], [0, -1]);
    eq(-7, [1], [-7]);
  },
  // 비율 0 은 0 (-0 아님)
  C5() {
    eq(5, [0, 1, 1], [0, 3, 2]);
    eq(-5, [0, 1, 1], [0, -2, -3]);
    eq(1, [0, 1], [0, 1]);
    eq(-3, [1, 0], [-3, 0]);
  },
  // RangeError
  C6() {
    const bad = [
      [5, []],
      [5, [1, -1]],
      [5, [0, 0]],
      [5, [0]],
      [1.5, [1, 1]],
      [NaN, [1]],
      [Infinity, [1]],
      ['5', [1]],
      [undefined, [1]],
      [5, [NaN, 1]],
      [5, [Infinity, 1]],
      [5, [-Infinity, 1]],
      [5, ['1', 1]],
      [5, [null, 1]],
      [5, [undefined, 1]],
      [5, [1n, 1]],
    ];
    for (const [t, rs] of bad) {
      assert.throws(() => allocate(t, rs), RangeError, `allocate(${String(t)}, [${rs.map(String)}]) 는 RangeError`);
    }
  },
  // 입력 배열 불변
  C7() {
    const ratios = [3, 1, 3];
    const copy = ratios.slice();
    const r = allocate(10, ratios);
    assert.deepStrictEqual(ratios, copy);
    assert.notEqual(r, ratios);
    const frozen = Object.freeze([1, 2, 3, 0]);
    assert.deepStrictEqual(allocate(-10, frozen), [-2, -3, -5, 0]);
  },
  // 큰 금액: 부동소수 정밀도 손실 없이 규칙 그대로
  C8() {
    eq(MAX, [1, 1, 1], [3002399751580331, 3002399751580330, 3002399751580330]);
    eq(-MAX, [1, 1], [-4503599627370495, -4503599627370496]);
    eq(MAX - 1, [3, 1], [6755399441055743, 2251799813685247]);
    eq(MAX, [MAX, 1], [9007199254740990, 1]);
    eq(-MAX, [MAX, 1], ref(-MAX, [MAX, 1]));
    eq(MAX, [MAX, MAX, 1], ref(MAX, [MAX, MAX, 1]));
  },
  // 무작위 대조: 고정 시드, BigInt 기준 구현과 일치
  C9() {
    const rand = mulberry32(20261222);
    const bigNat = () => Math.floor(rand() * 2 ** 21) * 2 ** 32 + Math.floor(rand() * 2 ** 32);
    const edges = [MAX, -MAX, MAX - 1, -(MAX - 1), 1, -1, 0];
    for (let k = 0; k < 3000; k++) {
      let total;
      const p = rand();
      if (p < 0.1) total = edges[Math.floor(rand() * edges.length)];
      else if (p < 0.4) total = Math.floor(rand() * 2001) - 1000;
      else total = (rand() < 0.5 ? -1 : 1) * bigNat();
      const n = 1 + Math.floor(rand() * 6);
      const ratios = [];
      for (let i = 0; i < n; i++) {
        const q = rand();
        if (q < 0.15) ratios.push(0);
        else if (q < 0.75) ratios.push(1 + Math.floor(rand() * 1000));
        else ratios.push(bigNat());
      }
      if (ratios.every((x) => x === 0)) ratios[0] = 1;
      const got = allocate(total, ratios);
      assert.deepStrictEqual(got, ref(total, ratios), `allocate(${total}, [${ratios}])`);
      assert.equal(sum(got), BigInt(total));
    }
  },
  // 정수가 아닌 비율
  C10() {
    eq(10, [0.5, 0.25, 0.25], [5, 3, 2]);
    eq(7, [1.5, 0.5], [5, 2]);
    for (const [t, rs] of [[100, [0.1, 0.2, 0.7]], [MAX, [0.1, 0.3]], [-MAX, [2.5, 0.001, 7]]]) {
      const r = allocate(t, rs);
      assert.equal(r.length, rs.length);
      r.forEach((x) => assert.ok(Number.isSafeInteger(x)));
      assert.equal(sum(r), BigInt(t), `allocate(${t}, [${rs}]) 합`);
    }
  },
};

const id = process.argv[2];
if (!checks[id]) {
  console.error(`알 수 없는 기준: ${id}`);
  process.exit(2);
}
checks[id]();
console.log(`ok ${id}`);
