#!/usr/bin/env node
'use strict';

// Stop
// 응답을 끝내기 전에 harness.json 의 build → lint → test 를 돌린다.
// 실패하면 exit 2 로 종료를 막고 실패 출력을 Claude에게 돌려준다 ("다 됐습니다"라고 끝내지 못하게).
// 같은 실패로 끝없이 막지 않도록 rubric.maxRounds 번 연속 실패하면 사람에게 넘기고 통과시킨다.
// 소스가 마지막 통과 때와 같으면 다시 돌리지 않는다 (대화만 한 턴에 빌드를 돌리지 않게).

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { projectRoot, loadForHook } = require('./lib/config');

const TIMEOUT_MS = 10 * 60 * 1000;
const TAIL_LINES = 60;

const cfg = loadForHook('warn');
if (!cfg) process.exit(0);

const steps = ['build', 'lint', 'test']
  .map((name) => [name, (cfg.commands || {})[name]])
  .filter(([, cmd]) => cmd && cmd.trim());
if (steps.length === 0) process.exit(0);

const root = projectRoot();
const dir = path.join(root, '.harness');
const okFile = path.join(dir, 'gate-ok');
const failFile = path.join(dir, 'gate-fails');
const read = (f) => {
  try {
    return fs.readFileSync(f, 'utf8').trim();
  } catch {
    return '';
  }
};
const save = (f, v) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(f, String(v));
};

// 소스 상태 지문: tracked 변경 내용 + 새 파일 이름.
// ponytail: 새 파일의 내용 변경은 지문에 안 들어간다. 문제가 되면 해시에 내용을 더한다.
const scope = cfg.paths.source.length ? cfg.paths.source : ['.'];
const git = (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
const diff = git(['diff', 'HEAD', '--', ...scope]);
const untracked = git(['ls-files', '-o', '--exclude-standard', '--', ...scope]);
const fingerprint =
  diff.status === 0 ? crypto.createHash('sha1').update(diff.stdout + untracked.stdout).digest('hex') : '';
if (fingerprint && read(okFile) === fingerprint) process.exit(0);

for (const [name, cmd] of steps) {
  const r = spawnSync('sh', ['-c', cmd], { cwd: root, encoding: 'utf8', timeout: TIMEOUT_MS });
  if (r.status === 0) continue;

  const fails = Number(read(failFile) || 0) + 1;
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-TAIL_LINES).join('\n');
  if (fails >= cfg.rubric.maxRounds) {
    save(failFile, 0);
    process.stdout.write(
      JSON.stringify({ systemMessage: `게이트(${name}) ${fails}번 연속 실패 — 자동 수정을 멈추고 사람에게 넘깁니다.\n$ ${cmd}\n${out}` }),
    );
    process.exit(0);
  }
  save(failFile, fails);
  process.stderr.write(
    `게이트 실패 (${name}, ${fails}/${cfg.rubric.maxRounds}): 끝내기 전에 고치세요.\n$ ${cmd}\n${r.error ? r.error.message : out}\n`,
  );
  process.exit(2);
}

save(failFile, 0);
if (fingerprint) save(okFile, fingerprint);
