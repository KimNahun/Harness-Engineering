'use strict';
const RE = /^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/;
function mergeRanges(ranges) {
  const segs = [];
  for (const s of ranges) {
    const m = RE.exec(s);
    if (!m) throw new RangeError(`bad format: ${s}`);
    const [sh, sm, eh, em] = m.slice(1).map(Number);
    if (sm > 59 || em > 59 || sh > 23 || eh > 24 || (eh === 24 && em !== 0)) throw new RangeError(`bad time: ${s}`);
    const a = sh * 60 + sm, b = eh * 60 + em;
    if (a === b) throw new RangeError(`empty: ${s}`);
    if (b > a) segs.push([a, b]);
    else { segs.push([a, 1440]); if (b > 0) segs.push([0, b]); }
  }
  segs.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const out = [];
  for (const [a, b] of segs) {
    const last = out[out.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  const f = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  return out.map(([a, b]) => `${f(a)}-${f(b)}`);
}
module.exports = { mergeRanges };
