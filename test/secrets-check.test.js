'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { validConfig, tmpProject, runHook, sh } = require('./helpers');

function repo() {
  const root = tmpProject(validConfig({ secrets: ['.env*', '*.pem', 'Secrets.xcconfig'] }));
  sh(root, 'git init -q && git config user.email t@t && git config user.name t');
  fs.mkdirSync(path.join(root, 'src'));
  fs.writeFileSync(path.join(root, 'src', 'app.js'), '1');
  fs.writeFileSync(path.join(root, '.env'), 'TOKEN=x');
  return root;
}
const bash = (root, command) => runHook('secrets-check.js', root, { tool_name: 'Bash', tool_input: { command } });

test('git add -A 에 .env 가 섞이면 막는다', () => {
  const r = bash(repo(), 'git add -A && git commit -m x');
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /- \.env/);
});

test('git add . 도 같은 기준', () => {
  assert.strictEqual(bash(repo(), 'git add .').code, 2);
});

test('비밀 파일이 없는 경로만 올리면 통과', () => {
  assert.strictEqual(bash(repo(), 'git add src/app.js').code, 0);
});

test('.gitignore 된 비밀 파일은 막지 않는다', () => {
  const root = repo();
  fs.writeFileSync(path.join(root, '.gitignore'), '.env\n');
  assert.strictEqual(bash(root, 'git add -A').code, 0);
});

test('이미 staged 된 비밀 파일이 있으면 commit 을 막는다', () => {
  const root = repo();
  fs.writeFileSync(path.join(root, 'dev.pem'), 'k');
  sh(root, 'git add dev.pem');
  const r = bash(root, 'git commit -m "add key"');
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /dev\.pem/);
});

test('commit -am 은 바뀐 tracked 파일까지 본다', () => {
  const root = repo();
  fs.writeFileSync(path.join(root, 'Secrets.xcconfig'), 'A=1');
  sh(root, 'git add -f Secrets.xcconfig && git commit -qm init');
  fs.writeFileSync(path.join(root, 'Secrets.xcconfig'), 'A=2');
  assert.strictEqual(bash(root, 'git commit -am update').code, 2);
});

test('git 이 아닌 명령은 건드리지 않는다', () => {
  assert.strictEqual(bash(repo(), 'cat .env').code, 0);
});
