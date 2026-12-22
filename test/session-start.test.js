'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { validConfig, tmpProject, runHook } = require('./helpers');

const start = (root) => runHook('session-start.js', root, { hook_event_name: 'SessionStart', source: 'compact' });
const put = (root, f, v) => {
  fs.mkdirSync(path.join(root, '.harness'), { recursive: true });
  fs.writeFileSync(path.join(root, '.harness', f), v);
};

test('harness.json 이 없으면 만드는 방법만 알린다', () => {
  const out = start(tmpProject()).stdout;
  assert.match(out, /harness-init/);
  assert.doesNotMatch(out, /진행 중인/);
});

test('harness.json 이 있으면 도구 경로를 알린다 (플러그인 설치에서도 같은 명령을 쓰게)', () => {
  const out = start(tmpProject(validConfig())).stdout;
  assert.match(out, /H=\/.+\/\.claude\/hooks\/lib/);
  assert.doesNotMatch(out, /진행 중인/);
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
  const root = tmpProject(validConfig());
  put(root, 'spec.json', '{}');
  put(root, 'done', '');
  assert.doesNotMatch(start(root).stdout, /진행 중인/);
});

test('평가가 10회를 넘어도 마지막 회차를 맞게 고른다', () => {
  const root = tmpProject(validConfig());
  put(root, 'spec.json', '{}');
  put(root, 'eval-2.md', '판정: 불합격');
  put(root, 'eval-10.md', '판정: 합격');
  assert.match(start(root).stdout, /평가 2회, 마지막: 판정: 합격/);
});
