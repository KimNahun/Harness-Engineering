'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { validateSpec } = require('../.claude/hooks/lib/spec');
const { tmpProject } = require('./helpers');

const SPEC = path.join(__dirname, '..', '.claude', 'hooks', 'lib', 'spec.js');
const okSpec = (criteria) => ({ title: '빈 목록 안내', size: 'full', criteria });

function project(spec) {
  const root = tmpProject();
  fs.mkdirSync(path.join(root, '.harness'));
  fs.writeFileSync(path.join(root, '.harness', 'spec.json'), JSON.stringify(spec));
  return root;
}
const run = (root, cmd) => spawnSync('node', [SPEC, cmd], { env: { ...process.env, CLAUDE_PROJECT_DIR: root }, encoding: 'utf8' });

test('형식 검사: id 형식·중복, verify 없음, size', () => {
  assert.deepStrictEqual(validateSpec(okSpec([{ id: 'C1', text: 't', verify: 'true' }])), []);
  const errs = validateSpec({ title: 'x', size: 'big', criteria: [{ id: 'C1', text: 't', verify: '' }, { id: 'C1', text: 't', verify: 'x' }] });
  assert.ok(errs.some((e) => e.startsWith('size')));
  assert.ok(errs.some((e) => e.includes('verify')));
  assert.ok(errs.some((e) => e.includes('중복')));
});

test('verify: 기준별 명령을 돌리고 결과를 verify.json 에 남긴다', () => {
  const root = project(okSpec([
    { id: 'C1', text: '통과하는 기준', verify: 'true' },
    { id: 'C2', text: '실패하는 기준', verify: 'echo "expected 3 got 2" && exit 1' },
  ]));
  const r = run(root, 'verify');
  assert.strictEqual(r.status, 1);
  assert.match(r.stdout, /✓ C1/);
  assert.match(r.stdout, /✗ C2[\s\S]*expected 3 got 2/);
  assert.match(r.stdout, /1\/2 통과/);
  const saved = JSON.parse(fs.readFileSync(path.join(root, '.harness', 'verify.json'), 'utf8'));
  assert.deepStrictEqual(saved.results.map((x) => x.pass), [true, false]);
});

test('verify: 모두 통과하면 exit 0', () => {
  assert.strictEqual(run(project(okSpec([{ id: 'C1', text: 'ok', verify: 'true' }])), 'verify').status, 0);
});

test('깨진 spec 은 exit 2 와 이유', () => {
  const r = run(project({ title: 'x' }), 'check');
  assert.strictEqual(r.status, 2);
  assert.match(r.stderr, /spec.json 형식 오류/);
});
