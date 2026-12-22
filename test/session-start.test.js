'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { tmpProject, runHook } = require('./helpers');

const start = (root) => runHook('session-start.js', root, { hook_event_name: 'SessionStart', source: 'compact' });
const put = (root, f, v) => {
  fs.mkdirSync(path.join(root, '.harness'), { recursive: true });
  fs.writeFileSync(path.join(root, '.harness', f), v);
};

test('진행 중인 작업이 없으면 아무것도 넣지 않는다', () => {
  assert.strictEqual(start(tmpProject()).stdout, '');
});

test('단계·평가 회차·기준 통과 현황을 넣는다', () => {
  const root = tmpProject();
  put(root, 'spec.json', JSON.stringify({ title: '빈 목록 안내' }));
  put(root, 'stage', 'generate');
  put(root, 'red.json', '{}');
  put(root, 'eval-1.md', '판정: 불합격\n...');
  put(root, 'verify.json', JSON.stringify({ results: [{ id: 'C1', pass: true }, { id: 'C2', pass: false }] }));
  const out = start(root).stdout;
  assert.match(out, /빈 목록 안내/);
  assert.match(out, /단계: generate/);
  assert.match(out, /RED 기록 있음/);
  assert.match(out, /평가 1회, 마지막: 판정: 불합격/);
  assert.match(out, /1\/2 기준 통과 \(실패: C2\)/);
});

test('끝난 작업(done)은 넣지 않는다', () => {
  const root = tmpProject();
  put(root, 'spec.json', '{}');
  put(root, 'done', '');
  assert.strictEqual(start(root).stdout, '');
});
