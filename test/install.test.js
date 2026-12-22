'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { tmpProject } = require('./helpers');

const INSTALL = path.join(__dirname, '..', 'install.sh');
const install = (...args) => spawnSync('bash', [INSTALL, ...args], { encoding: 'utf8' });

test('예시를 골라 설치하면 훅·에이전트·설정이 생기고 검증을 통과한다', () => {
  const dst = tmpProject();
  const r = install(dst, 'flutter');
  assert.strictEqual(r.status, 0, r.stderr);
  for (const f of ['.claude/settings.json', '.claude/CLAUDE.md', '.claude/hooks/stop-gate.js', '.claude/agents/evaluator.md', '.claude/commands/harness.md']) {
    assert.ok(fs.existsSync(path.join(dst, f)), f);
  }
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(dst, 'harness.json'), 'utf8')).stack.startsWith('Flutter'), true);
  assert.match(fs.readFileSync(path.join(dst, '.gitignore'), 'utf8'), /^\.harness\/$/m);
});

test('두 번 설치해도 .gitignore 줄이 겹치지 않는다', () => {
  const dst = tmpProject();
  install(dst, 'writing');
  fs.rmSync(path.join(dst, '.claude'), { recursive: true });
  install(dst, 'writing');
  const lines = fs.readFileSync(path.join(dst, '.gitignore'), 'utf8').split('\n').filter((l) => l === '.harness/');
  assert.strictEqual(lines.length, 1);
});

test('이미 있는 .claude/settings.json 은 덮어쓰지 않고 멈춘다', () => {
  const dst = tmpProject();
  fs.mkdirSync(path.join(dst, '.claude'));
  fs.writeFileSync(path.join(dst, '.claude', 'settings.json'), '{"mine": true}');
  const r = install(dst, 'flutter');
  assert.notStrictEqual(r.status, 0);
  assert.strictEqual(fs.readFileSync(path.join(dst, '.claude', 'settings.json'), 'utf8'), '{"mine": true}');
});

test('없는 예시 이름이면 목록을 보여 주고 실패한다', () => {
  const r = install(tmpProject(), 'cobol');
  assert.notStrictEqual(r.status, 0);
  assert.match(r.stderr, /swift-ios/);
});
