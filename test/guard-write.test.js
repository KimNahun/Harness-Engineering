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

// ---- 단계·TDD 규칙 ----
const setStage = (root, stage) => {
  fs.mkdirSync(path.join(root, '.harness'), { recursive: true });
  fs.writeFileSync(path.join(root, '.harness', 'stage'), stage);
};
const tddCfg = () => validConfig({ tdd: true, commands: { build: '', lint: '', test: 'npm test' } });

test('생성 단계에서는 명세·RED·검증 기록을 바꿀 수 없다', () => {
  const root = tmpProject(validConfig());
  setStage(root, 'generate');
  for (const f of ['.harness/spec.json', '.harness/red.json', '.harness/verify.json']) {
    assert.strictEqual(write(root, f).code, 2, f);
  }
  assert.strictEqual(write(root, '.harness/changes.md').code, 0);
});

test('테스트 단계에서는 테스트만 쓸 수 있다', () => {
  const root = tmpProject(tddCfg());
  setStage(root, 'test');
  assert.strictEqual(write(root, 'src/__tests__/a.test.ts').code, 0);
  const r = write(root, 'src/a.ts');
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /테스트 작성 단계/);
});

test('TDD: RED 기록 없이는 생성 단계여도 소스를 못 쓴다', () => {
  const root = tmpProject(tddCfg());
  setStage(root, 'generate');
  const r = write(root, 'src/a.ts');
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /RED/);
  fs.writeFileSync(path.join(root, '.harness', 'red.json'), '{}');
  assert.strictEqual(write(root, 'src/a.ts').code, 0);
});

test('TDD: 생성 단계에서는 테스트가 잠긴다', () => {
  const root = tmpProject(tddCfg());
  setStage(root, 'generate');
  const r = write(root, 'src/__tests__/a.test.ts');
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /구현을 고치세요/);
});

test('TDD: 작은 수정(size quick)은 RED 없이 쓸 수 있다', () => {
  const root = tmpProject(tddCfg());
  setStage(root, 'generate');
  fs.writeFileSync(path.join(root, '.harness', 'spec.json'), JSON.stringify({ size: 'quick' }));
  assert.strictEqual(write(root, 'src/a.ts').code, 0);
});

test('TDD 가 꺼져 있으면 생성 단계에서도 테스트를 쓸 수 있다', () => {
  const root = tmpProject(validConfig());
  setStage(root, 'generate');
  assert.strictEqual(write(root, 'src/__tests__/a.test.ts').code, 0);
});

test('기록 파일(stage·red·verify)은 단계와 상관없이 쓰기 도구로 못 쓴다', () => {
  const root = tmpProject(tddCfg());
  for (const f of ['.harness/stage', '.harness/red.json', '.harness/verify.json']) {
    const r = write(root, f);
    assert.strictEqual(r.code, 2, f);
    assert.match(r.stderr, /tdd\.js·spec\.js/);
  }
});

test('작업 중에는 harness.json 과 명세가 잠긴다 (tdd 를 끄거나 기준을 바꿔 통과 금지)', () => {
  const root = tmpProject(tddCfg());
  assert.strictEqual(write(root, 'harness.json').code, 0);
  for (const stage of ['test', 'generate']) {
    setStage(root, stage);
    assert.strictEqual(write(root, 'harness.json').code, 2, stage);
    assert.strictEqual(write(root, '.harness/spec.json').code, 2, stage);
  }
});
