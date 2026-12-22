#!/usr/bin/env node
'use strict';

// PostToolUse (Write|Edit|MultiEdit)
// 방금 고친 파일의 확장자에 맞는 검사 명령(harness.json checks)을 돌린다.
// 문법 오류를 빌드 단계까지 끌고 가지 않고, 고친 바로 그 자리에서 Claude에게 돌려준다.
// 명령에는 파일 경로를 문자열로 끼워 넣지 않고 환경 변수 $FILE 로 넘긴다 (경로에 따옴표·공백이 있어도 안전).

const path = require('path');
const { spawnSync } = require('child_process');
const { projectRoot, loadForHook, relative, readInput } = require('./lib/config');

const TIMEOUT_MS = 120000;
const TAIL_LINES = 40;

const input = readInput();
const root = projectRoot();
const file = (input.tool_input || {}).file_path;
if (!file || relative(root, file) === null) process.exit(0);

const cfg = loadForHook('block');
if (!cfg) process.exit(0);

const ext = path.extname(file);
const failures = [];
for (const check of cfg.checks.filter((c) => c.ext.includes(ext))) {
  const r = spawnSync('sh', ['-c', check.run], {
    cwd: root,
    env: { ...process.env, FILE: path.resolve(root, file) },
    encoding: 'utf8',
    timeout: TIMEOUT_MS,
  });
  if (r.status !== 0) {
    const out = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-TAIL_LINES).join('\n');
    failures.push(`$ ${check.run}\n${r.error ? r.error.message : out}`);
  }
}

if (failures.length) {
  process.stderr.write(`검사 실패: ${relative(root, file)}\n\n${failures.join('\n\n')}\n\n이 파일을 먼저 고치세요.\n`);
  process.exit(2);
}
