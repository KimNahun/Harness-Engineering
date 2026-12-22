'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { validConfig, tmpProject, runHook } = require('./helpers');

const write = (root, rel) => runHook('guard-write.js', root, { tool_name: 'Write', tool_input: { file_path: path.join(root, rel) } });

test('단계 표시 없이 소스 파일을 쓰면 막는다 (exit 2)', () => {
  const root = tmpProject(validConfig());
  const r = write(root, 'src/app.ts');
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /BLOCKED: src\/app.ts/);
});

test('Generator 단계에서는 허용한다', () => {
  const root = tmpProject(validConfig());
  fs.mkdirSync(path.join(root, '.harness'));
  fs.writeFileSync(path.join(root, '.harness', 'stage'), 'generate\n');
  assert.strictEqual(write(root, 'src/app.ts').code, 0);
});

test('테스트 경로·소스 밖·설정 파일은 언제나 허용한다', () => {
  const root = tmpProject(validConfig());
  assert.strictEqual(write(root, 'src/__tests__/app.test.ts').code, 0);
  assert.strictEqual(write(root, 'README.md').code, 0);
  assert.strictEqual(write(root, 'harness.json').code, 0);
  assert.strictEqual(write(root, '.harness/spec.md').code, 0);
});

test('설정이 없으면 아무것도 막지 않는다', () => {
  assert.strictEqual(write(tmpProject(), 'src/app.ts').code, 0);
});

test('설정이 깨졌으면 소스 쓰기를 막고 이유를 보여 준다', () => {
  const root = tmpProject();
  fs.writeFileSync(path.join(root, 'harness.json'), '{"name": "x"}');
  const r = write(root, 'src/app.ts');
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /설정 오류/);
});

test('paths.source 가 빈 배열이면 차단을 끈다', () => {
  const root = tmpProject(validConfig({ paths: { source: [] } }));
  assert.strictEqual(write(root, 'src/app.ts').code, 0);
});
