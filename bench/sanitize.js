#!/usr/bin/env node
'use strict';

// 공개 전에 결과 파일에서 이 PC 의 경로와 쓸모없는 계정·세션 정보를 지운다.
//   node bench/sanitize.js
// - 레포 절대 경로 → <repo>, 홈 경로 → ~, 임시 폴더 → <tmp>
// - claude.json 의 session_id·uuid·credential_expires_at 삭제 (재현에 필요 없음)

const fs = require('fs');
const os = require('os');
const path = require('path');

const repo = path.resolve(__dirname, '..');
const home = os.homedir();
const tmp = fs.realpathSync(os.tmpdir());
const swaps = [
  [repo, '<repo>'],
  [home, '~'],
  [tmp, '<tmp>'],
  [os.tmpdir(), '<tmp>'],
].filter(([a]) => a && a.length > 1);

let changed = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.isFile()) clean(p);
  }
}
function clean(file) {
  let s = fs.readFileSync(file, 'utf8');
  const before = s;
  for (const [a, b] of swaps) s = s.split(a).join(b);
  if (path.basename(file) === 'claude.json') {
    try {
      const j = JSON.parse(s);
      for (const k of ['session_id', 'uuid', 'credential_expires_at']) delete j[k];
      s = JSON.stringify(j, null, 2) + '\n';
    } catch {}
  }
  if (s !== before) {
    fs.writeFileSync(file, s);
    changed++;
  }
}

for (const d of fs.readdirSync(__dirname).filter((d) => /^results(-.+)?$/.test(d))) walk(path.join(__dirname, d));
console.log(`정리한 파일 ${changed}개`);
