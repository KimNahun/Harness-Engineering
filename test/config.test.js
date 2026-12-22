'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { validate, load, relative, under } = require('../.claude/hooks/lib/config');
const { validConfig, tmpProject } = require('./helpers');

test('올바른 설정은 오류가 없다', () => {
  assert.deepStrictEqual(validate(validConfig()), []);
});

test('가중치 합이 100이 아니면 오류', () => {
  const cfg = validConfig();
  cfg.rubric.criteria[1].weight = 30;
  assert.ok(validate(cfg).some((e) => e.includes('가중치 합')));
});

test('검사 명령에 $FILE이 없으면 오류', () => {
  const cfg = validConfig({ checks: [{ ext: ['.ts'], run: 'tsc --noEmit' }] });
  assert.ok(validate(cfg).some((e) => e.includes('checks[0].run')));
});

test('확장자는 점으로 시작해야 한다', () => {
  const cfg = validConfig({ checks: [{ ext: ['ts'], run: 'eslint "$FILE"' }] });
  assert.ok(validate(cfg).some((e) => e.includes('checks[0].ext')));
});

test('모르는 명령 이름은 오류', () => {
  const cfg = validConfig({ commands: { deploy: 'x' } });
  assert.ok(validate(cfg).some((e) => e.includes('commands.deploy')));
});

test('설정 파일이 없으면 null, 깨졌으면 예외', () => {
  assert.strictEqual(load(tmpProject()), null);
  const dir = tmpProject();
  fs.writeFileSync(path.join(dir, 'harness.json'), JSON.stringify({ name: 'x' }));
  assert.throws(() => load(dir), /harness.json 설정 오류/);
});

test('경로 판정: 프로젝트 밖은 null, 폴더 경계를 지킨다', () => {
  assert.strictEqual(relative('/p', '/p/src/a.ts'), 'src/a.ts');
  assert.strictEqual(relative('/p', '/other/a.ts'), null);
  assert.ok(under('src/a.ts', ['src/']));
  assert.ok(!under('srcx/a.ts', ['src/']));
  assert.ok(under('anything.md', ['.']));
});

test('경로에 glob 을 쓰면 어느 깊이의 폴더든 맞춘다', () => {
  assert.ok(under('src/__tests__/a.test.ts', ['src/**/__tests__/']));
  assert.ok(under('src/features/cart/__tests__/a.test.ts', ['src/**/__tests__/']));
  assert.ok(!under('src/features/cart/a.ts', ['src/**/__tests__/']));
});

test('tdd 는 true/false, 켜면 test 명령이 필요하다', () => {
  assert.ok(validate(validConfig({ tdd: 'yes' })).some((e) => e.startsWith('tdd:')));
  assert.ok(validate(validConfig({ tdd: true })).some((e) => e.includes('commands.test')));
  assert.deepStrictEqual(validate(validConfig({ tdd: true, commands: { test: 'npm test' } })), []);
});

test('blockCommands 는 올바른 정규식이어야 한다', () => {
  assert.deepStrictEqual(validate(validConfig({ blockCommands: ['kubectl delete'] })), []);
  assert.ok(validate(validConfig({ blockCommands: ['('] })).some((e) => e.includes('blockCommands[0]')));
});

test('e2e 명령을 쓸 수 있다', () => {
  assert.deepStrictEqual(validate(validConfig({ commands: { test: 'x', e2e: 'npx playwright test' } })), []);
});
