#!/usr/bin/env node
'use strict';

// 참고 구현이 숨긴 테스트를 모두 통과하는지 확인한다 (채점 테스트 자체가 맞는지).
//   node bench/check-tasks.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

let failed = 0;
for (const task of fs.readdirSync(path.join(__dirname, 'tasks'))) {
  const T = path.join(__dirname, 'tasks', task);
  const { lang } = JSON.parse(fs.readFileSync(path.join(T, 'meta.json'), 'utf8'));
  const W = fs.mkdtempSync(path.join(os.tmpdir(), `ref-${task}-`));
  const pkg = lang === 'node' ? 'src' : 'app';
  fs.mkdirSync(path.join(W, pkg));
  if (lang === 'python') fs.writeFileSync(path.join(W, pkg, '__init__.py'), '');
  for (const f of fs.readdirSync(path.join(T, 'reference'))) fs.copyFileSync(path.join(T, 'reference', f), path.join(W, pkg, f));
  const env = { ...process.env, TARGET: W };
  delete env.NODE_TEST_CONTEXT;
  const hidden = path.join(T, 'hidden');
  const r =
    lang === 'node'
      ? spawnSync('node', ['--test', ...fs.readdirSync(hidden).map((f) => path.join(hidden, f))], { env, encoding: 'utf8' })
      : spawnSync('python3', ['-m', 'unittest', 'discover', '-s', hidden, '-p', 'test_*.py'], { env, encoding: 'utf8' });
  console.log(`${r.status === 0 ? '✓' : '✗'} ${task}`);
  if (r.status !== 0) {
    failed++;
    console.log(`${r.stdout}${r.stderr}`.split('\n').slice(-20).join('\n'));
  }
}
process.exit(failed ? 1 : 0);
