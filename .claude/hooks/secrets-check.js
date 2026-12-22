#!/usr/bin/env node
'use strict';

// PreToolUse (Bash)
// git add / git commit 이 harness.json secrets 패턴에 맞는 파일을 올리려 하면 실행 전에 막는다.
//   git add <경로...>  → 그 경로 아래 바뀐·새 파일 (.gitignore 된 것은 제외)
//   git add -A / .     → 저장소 전체의 바뀐·새 파일
//   git commit         → 이미 staged 된 파일 (+ -a 면 바뀐 tracked 파일)
// ponytail: 셸 구문은 &&·||·;·| 로만 나눈다. 서브셸·별칭까지 따라가진 않는다.

const { spawnSync } = require('child_process');
const { projectRoot, loadForHook, readInput } = require('./lib/config');
const { matchesAny } = require('./lib/glob');

const command = ((readInput().tool_input || {}).command || '').trim();
if (!/\bgit\b/.test(command)) process.exit(0);

const cfg = loadForHook('block');
if (!cfg || cfg.secrets.length === 0) process.exit(0);

const root = projectRoot();
const git = (args) => {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split('\n').filter(Boolean) : [];
};
const unquote = (s) => s.replace(/^['"]|['"]$/g, '');

const candidates = new Set();
for (const segment of command.split(/&&|\|\||;|\||\n/)) {
  const t = segment.trim().split(/\s+/).map(unquote);
  const g = t.indexOf('git');
  if (g < 0) continue;
  let i = g + 1;
  while (i < t.length && t[i].startsWith('-')) i += ['-C', '-c'].includes(t[i]) ? 2 : 1;
  const sub = t[i];
  const args = t.slice(i + 1);
  const flags = args.filter((a) => a.startsWith('-'));
  const paths = args.filter((a) => !a.startsWith('-'));

  if (sub === 'add') {
    git(['ls-files', '-mo', '--exclude-standard', '--', ...paths]).forEach((f) => candidates.add(f));
  } else if (sub === 'commit') {
    git(['diff', '--cached', '--name-only']).forEach((f) => candidates.add(f));
    if (flags.some((f) => f === '--all' || /^-[a-zA-Z]*a/.test(f))) {
      git(['diff', '--name-only']).forEach((f) => candidates.add(f));
    }
  }
}

const hits = [...candidates].filter((f) => matchesAny(f, cfg.secrets));
if (hits.length) {
  process.stderr.write(
    `BLOCKED: 비밀 파일이 커밋에 들어가려 합니다 (harness.json secrets):\n` +
      hits.map((f) => `  - ${f}`).join('\n') +
      `\n.gitignore 에 넣거나 git restore --staged <파일> 로 빼세요.\n`,
  );
  process.exit(2);
}
