'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { validConfig, tmpProject, sh } = require('./helpers');

const TDD = path.join(__dirname, '..', '.claude', 'hooks', 'lib', 'tdd.js');
const run = (root, cmd) => spawnSync('node', [TDD, cmd], { env: { ...process.env, CLAUDE_PROJECT_DIR: root }, encoding: 'utf8' });

// test 명령: test/ 안의 .js 를 모두 실행, 하나라도 실패하면 실패
function repo() {
  const cfg = validConfig({
    tdd: true,
    paths: { source: ['src/'], tests: ['test/'] },
    commands: { build: '', lint: '', test: 'for f in test/*.js; do node "$f" || exit 1; done' },
  });
  const root = tmpProject(cfg);
  sh(root, 'git init -q && git config user.email t@t && git config user.name t && mkdir -p src test');
  fs.writeFileSync(path.join(root, 'src', 'sum.js'), 'module.exports = () => 0;\n');
  sh(root, 'printf ".harness/\\n" > .gitignore && git add -A && git commit -qm init');
  return root;
}
const writeTest = (root, body) =>
  fs.writeFileSync(path.join(root, 'test', 'sum.test.js'), `const sum = require('../src/sum');\n${body}\n`);

test('새 테스트가 실패하면 RED 를 기록한다', () => {
  const root = repo();
  writeTest(root, "if (sum(1, 2) !== 3) { console.error('expected 3'); process.exit(1); }");
  const r = run(root, 'red');
  assert.strictEqual(r.status, 0, r.stderr);
  const rec = JSON.parse(fs.readFileSync(path.join(root, '.harness', 'red.json'), 'utf8'));
  assert.deepStrictEqual(Object.keys(rec.tests), ['test/sum.test.js']);
  assert.match(rec.output, /expected 3/);
});

test('파이썬 바이트코드(__pycache__, .pyc)는 테스트 파일로 기록하지 않는다', () => {
  const root = repo();
  writeTest(root, "if (sum(1, 2) !== 3) { console.error('expected 3'); process.exit(1); }");
  fs.mkdirSync(path.join(root, 'test', '__pycache__'));
  fs.writeFileSync(path.join(root, 'test', '__pycache__', 'x.cpython-314.pyc'), 'bytecode');
  fs.writeFileSync(path.join(root, 'test', 'y.pyc'), 'bytecode');
  const r = run(root, 'red');
  assert.strictEqual(r.status, 0, r.stderr);
  const rec = JSON.parse(fs.readFileSync(path.join(root, '.harness', 'red.json'), 'utf8'));
  assert.deepStrictEqual(Object.keys(rec.tests), ['test/sum.test.js']);
});

test('불합격 뒤 테스트 단계로 돌아가 재현 테스트를 더하면 RED 를 다시 기록한다', () => {
  const root = repo();
  writeTest(root, "if (sum(1, 2) !== 3) { console.error('expected 3'); process.exit(1); }");
  assert.strictEqual(run(root, 'red').status, 0);
  fs.writeFileSync(path.join(root, 'src', 'sum.js'), 'module.exports = (a, b) => (a === 1 ? 3 : 0);\n');
  fs.writeFileSync(path.join(root, '.harness', 'stage'), 'test');
  fs.writeFileSync(path.join(root, 'test', 'edge.test.js'), "const sum = require('../src/sum');\nif (sum(2, 2) !== 4) { console.error('expected 4'); process.exit(1); }\n");
  const r = run(root, 'red');
  assert.strictEqual(r.status, 0, r.stderr);
  const rec = JSON.parse(fs.readFileSync(path.join(root, '.harness', 'red.json'), 'utf8'));
  assert.deepStrictEqual(Object.keys(rec.tests).sort(), ['test/edge.test.js', 'test/sum.test.js']);
  assert.match(rec.output, /expected 4/);
});

test('이미 통과하는 테스트는 RED 로 인정하지 않는다', () => {
  const root = repo();
  writeTest(root, "if (sum(1, 2) !== 0) process.exit(1);");
  const r = run(root, 'red');
  assert.strictEqual(r.status, 2);
  assert.match(r.stderr, /이미 통과/);
});

test('새 테스트가 없으면 RED 를 기록하지 않는다', () => {
  const r = run(repo(), 'red');
  assert.strictEqual(r.status, 2);
  assert.match(r.stderr, /새로 쓴 테스트가 없습니다/);
});

test('RED 이후 테스트를 고치면 check 가 잡는다', () => {
  const root = repo();
  writeTest(root, "if (sum(1, 2) !== 3) process.exit(1);");
  run(root, 'red');
  assert.strictEqual(run(root, 'check').status, 0);
  writeTest(root, '// 기대값을 지워 통과시키려는 시도');
  const r = run(root, 'check');
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /test\/sum.test.js/);
});

test('한글 이름 테스트 파일도 찾는다', () => {
  const root = repo();
  fs.writeFileSync(path.join(root, 'test', '합계.test.js'), "const sum = require('../src/sum');\nif (sum(1, 2) !== 3) process.exit(1);\n");
  const r = run(root, 'red');
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, /합계\.test\.js/);
});

test('테스트 명령 자체가 안 돌면(exit 127) RED 로 인정하지 않는다', () => {
  const root = repo();
  const cfg = JSON.parse(fs.readFileSync(path.join(root, 'harness.json'), 'utf8'));
  cfg.commands.test = 'nod --test';
  fs.writeFileSync(path.join(root, 'harness.json'), JSON.stringify(cfg));
  writeTest(root, "if (sum(1, 2) !== 3) process.exit(1);");
  const r = run(root, 'red');
  assert.strictEqual(r.status, 2);
  assert.match(r.stderr, /제대로 돌지 않았습니다/);
});

test('생성 단계에서는 RED 를 다시 기록할 수 없다', () => {
  const root = repo();
  writeTest(root, "if (sum(1, 2) !== 3) process.exit(1);");
  fs.mkdirSync(path.join(root, '.harness'), { recursive: true });
  fs.writeFileSync(path.join(root, '.harness', 'stage'), 'generate');
  const r = run(root, 'red');
  assert.strictEqual(r.status, 2);
  assert.match(r.stderr, /생성 단계/);
});
