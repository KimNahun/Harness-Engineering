'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOKS = path.join(__dirname, '..', '.claude', 'hooks');

function validConfig(over = {}) {
  return {
    name: 'demo',
    stack: 'Node.js',
    paths: { source: ['src/'], tests: ['src/__tests__/'] },
    commands: { build: '', test: '', lint: '' },
    checks: [],
    secrets: ['.env*', '*.pem'],
    rules: [],
    rubric: {
      pass: 7,
      floor: 4,
      maxRounds: 3,
      criteria: [
        { name: '정확성', weight: 60, critical: true, check: '요구대로 동작하는가' },
        { name: '단순성', weight: 40, check: '불필요한 코드가 없는가' },
      ],
    },
    ...over,
  };
}

// 임시 프로젝트 폴더. cfg가 있으면 harness.json을 쓴다.
function tmpProject(cfg) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-test-'));
  if (cfg) fs.writeFileSync(path.join(dir, 'harness.json'), JSON.stringify(cfg, null, 2));
  return dir;
}

// Claude Code가 훅을 부르는 방식 그대로: stdin에 JSON, CLAUDE_PROJECT_DIR 환경 변수.
function runHook(name, root, input) {
  const r = spawnSync('node', [path.join(HOOKS, name)], {
    input: JSON.stringify(input),
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    encoding: 'utf8',
  });
  return { code: r.status, stdout: r.stdout, stderr: r.stderr };
}

function sh(cwd, cmd) {
  const r = spawnSync('sh', ['-c', cmd], { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`${cmd}\n${r.stderr}`);
  return r.stdout;
}

module.exports = { validConfig, tmpProject, runHook, sh };
