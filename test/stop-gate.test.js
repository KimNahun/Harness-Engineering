'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { validConfig, tmpProject, runHook, sh } = require('./helpers');

// build 명령: src/ok 파일이 있으면 성공, 없으면 실패. 실행 횟수는 runs 파일에 센다.
function repo(rounds = 3) {
  const cfg = validConfig({
    commands: { build: 'echo x >> runs; test -f src/ok || { echo "build error: missing ok"; exit 1; }', test: '', lint: '' },
  });
  cfg.rubric.maxRounds = rounds;
  const root = tmpProject(cfg);
  sh(root, 'git init -q && git config user.email t@t && git config user.name t && mkdir src && echo 1 > src/a.js');
  sh(root, 'printf ".harness/\\nruns\\n" > .gitignore && git add -A && git commit -qm init');
  return root;
}
const stop = (root) => runHook('stop-gate.js', root, { hook_event_name: 'Stop', stop_hook_active: false });
const runs = (root) => fs.readFileSync(path.join(root, 'runs'), 'utf8').split('\n').filter(Boolean).length;

test('빌드가 실패하면 종료를 막고 출력을 돌려준다', () => {
  const r = stop(repo());
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /게이트 실패 \(build, 1\/3\)/);
  assert.match(r.stderr, /missing ok/);
});

test('maxRounds 번 연속 실패하면 사람에게 넘기고 통과시킨다', () => {
  const root = repo(2);
  assert.strictEqual(stop(root).code, 2);
  const r = stop(root);
  assert.strictEqual(r.code, 0);
  assert.match(JSON.parse(r.stdout).systemMessage, /2번 연속 실패/);
});

test('성공하면 통과하고, 소스가 그대로면 다시 돌리지 않는다', () => {
  const root = repo();
  fs.writeFileSync(path.join(root, 'src', 'ok'), '');
  assert.strictEqual(stop(root).code, 0);
  assert.strictEqual(stop(root).code, 0);
  assert.strictEqual(runs(root), 1);
  fs.writeFileSync(path.join(root, 'src', 'a.js'), '2');
  assert.strictEqual(stop(root).code, 0);
  assert.strictEqual(runs(root), 2);
});

test('명령이 하나도 없으면 아무것도 안 한다', () => {
  assert.strictEqual(stop(tmpProject(validConfig())).code, 0);
});

test('설정이 깨져도 종료를 막지 않고 알리기만 한다', () => {
  const root = tmpProject();
  fs.writeFileSync(path.join(root, 'harness.json'), '{"name": "x"}');
  const r = stop(root);
  assert.strictEqual(r.code, 0);
  assert.match(JSON.parse(r.stdout).systemMessage, /설정 오류/);
});

// ---- TDD ----
function tddRepo() {
  const cfg = validConfig({ tdd: true, paths: { source: ['src/'], tests: ['src/__tests__/'] }, commands: { build: '', lint: '', test: 'true' } });
  const root = tmpProject(cfg);
  sh(root, 'git init -q && git config user.email t@t && git config user.name t && mkdir -p src/__tests__ && echo 1 > src/a.js');
  sh(root, 'printf ".harness/\\n" > .gitignore && git add -A && git commit -qm init');
  return root;
}

test('TDD: 소스만 바뀌고 테스트 변경이 없으면 막는다', () => {
  const root = tddRepo();
  fs.writeFileSync(path.join(root, 'src', 'a.js'), '2');
  const r = stop(root);
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /테스트 변경이 없습니다[\s\S]*src\/a.js/);
  fs.writeFileSync(path.join(root, 'src', '__tests__', 'a.test.js'), 'ok');
  assert.strictEqual(stop(root).code, 0);
});

test('TDD: RED 이후 테스트를 고치면 막는다', () => {
  const root = tddRepo();
  const t = path.join(root, 'src', '__tests__', 'a.test.js');
  fs.writeFileSync(t, 'expect 3');
  fs.mkdirSync(path.join(root, '.harness'));
  const sha1 = require('crypto').createHash('sha1').update('expect 3').digest('hex');
  fs.writeFileSync(path.join(root, '.harness', 'red.json'), JSON.stringify({ tests: { 'src/__tests__/a.test.js': sha1 } }));
  fs.writeFileSync(path.join(root, 'src', 'a.js'), '3');
  assert.strictEqual(stop(root).code, 0);
  fs.writeFileSync(t, 'expect anything');
  fs.writeFileSync(path.join(root, 'src', 'a.js'), '4');
  const r = stop(root);
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /RED 이후 테스트가 바뀌었습니다/);
});

test('TDD: 작은 수정(size quick)은 테스트 없이 통과', () => {
  const root = tddRepo();
  fs.mkdirSync(path.join(root, '.harness'));
  fs.writeFileSync(path.join(root, '.harness', 'spec.json'), JSON.stringify({ size: 'quick' }));
  fs.writeFileSync(path.join(root, 'src', 'a.js'), '2');
  assert.strictEqual(stop(root).code, 0);
});

test('TDD: 게이트 통과 뒤 테스트만 고쳐도 다시 검사한다', () => {
  const cfg = validConfig({ tdd: true, paths: { source: ['src/'], tests: ['test/'] }, commands: { build: '', lint: '', test: 'true' } });
  const root = tmpProject(cfg);
  sh(root, 'git init -q && git config user.email t@t && git config user.name t && mkdir -p src test && echo 1 > src/a.js');
  sh(root, 'printf ".harness/\\n" > .gitignore && git add -A && git commit -qm init');
  const t = path.join(root, 'test', 'a.test.js');
  fs.writeFileSync(t, 'expect 2');
  fs.mkdirSync(path.join(root, '.harness'));
  const sha1 = require('crypto').createHash('sha1').update('expect 2').digest('hex');
  fs.writeFileSync(path.join(root, '.harness', 'red.json'), JSON.stringify({ tests: { 'test/a.test.js': sha1 } }));
  fs.writeFileSync(path.join(root, 'src', 'a.js'), '2');
  assert.strictEqual(stop(root).code, 0);
  fs.writeFileSync(t, 'expect anything');
  assert.strictEqual(stop(root).code, 2);
});

test('TDD: red.json 이 깨져 있으면 죽지 않고 막는다', () => {
  const root = tddRepo();
  fs.mkdirSync(path.join(root, '.harness'));
  fs.writeFileSync(path.join(root, '.harness', 'red.json'), '');
  fs.writeFileSync(path.join(root, 'src', 'a.js'), '2');
  const r = stop(root);
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /TDD 기록을 읽지 못했습니다/);
});
