'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const json = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('플러그인 훅은 프로젝트 설치 훅과 같다 (경로 변수만 다름)', () => {
  const project = JSON.stringify(json('.claude/settings.json').hooks);
  const plugin = JSON.stringify(json('.claude-plugin/hooks.json').hooks);
  assert.strictEqual(plugin, project.split('$CLAUDE_PROJECT_DIR/').join('${CLAUDE_PLUGIN_ROOT}/'));
});

test('plugin.json 이 가리키는 파일이 모두 있고, 에이전트를 빠뜨리지 않았다', () => {
  const p = json('.claude-plugin/plugin.json');
  for (const f of [p.commands, p.hooks, ...p.agents]) assert.ok(fs.existsSync(path.join(ROOT, f)), f);
  const all = fs.readdirSync(path.join(ROOT, '.claude', 'agents')).map((f) => `./.claude/agents/${f}`);
  assert.deepStrictEqual([...p.agents].sort(), all.sort());
});

test('marketplace.json 의 플러그인 이름·설명이 plugin.json 과 같다', () => {
  const p = json('.claude-plugin/plugin.json');
  const m = json('.claude-plugin/marketplace.json').plugins[0];
  assert.strictEqual(m.name, p.name);
  assert.strictEqual(m.description, p.description);
});
