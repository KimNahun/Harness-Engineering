#!/usr/bin/env node
'use strict';

// Stop
// 응답을 끝내기 전에 harness.json 의 build → lint → test 를 돌린다.
// 실패하면 exit 2 로 종료를 막고 실패 출력을 Claude에게 돌려준다 ("다 됐습니다"라고 끝내지 못하게).
// 같은 실패로 끝없이 막지 않도록 rubric.maxRounds 번 연속 실패하면 사람에게 넘기고 통과시킨다.
// 소스가 마지막 통과 때와 같으면 다시 돌리지 않는다 (대화만 한 턴에 빌드를 돌리지 않게).
// tdd 가 켜져 있으면 명령보다 먼저 두 가지를 본다:
//   ① 소스가 바뀌었는데 테스트는 하나도 안 바뀜 → 테스트 없는 변경
//   ② RED 기록 이후 테스트가 바뀜 → 테스트를 고쳐 통과시킨 것

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { projectRoot, loadForHook, under } = require('./lib/config');
const { changedSinceRed, changedFiles } = require('./lib/tdd');

const TIMEOUT_MS = 10 * 60 * 1000;
const TAIL_LINES = 60;

const cfg = loadForHook('warn');
if (!cfg) process.exit(0);

const root = projectRoot();
const shell = (cmd) => {
  const r = spawnSync('sh', ['-c', cmd], { cwd: root, encoding: 'utf8', timeout: TIMEOUT_MS });
  return { ok: r.status === 0, out: r.error ? r.error.message : `${r.stdout || ''}${r.stderr || ''}` };
};
const steps = ['build', 'lint', 'test']
  .map((name) => [name, (cfg.commands || {})[name]])
  .filter(([, cmd]) => cmd && cmd.trim())
  .map(([name, cmd]) => ({ name, cmd, run: () => shell(cmd) }));
if (cfg.tdd) steps.unshift({ name: 'tdd', cmd: 'TDD 규칙', run: tddCheck });
if (steps.length === 0) process.exit(0);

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

// 소스 상태 지문: tracked 변경 내용 + 새 파일 이름과 내용.
// tdd 면 테스트도 지문에 넣는다: 통과 뒤 테스트만 몰래 고쳐도 다시 검사하게.
const scope = cfg.paths.source.length ? [...cfg.paths.source, ...(cfg.tdd ? cfg.paths.tests || [] : [])] : ['.'];
const git = (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
const diff = git(['diff', 'HEAD', '--', ...scope]);
const untracked = git(['ls-files', '-o', '--exclude-standard', '--', ...scope]);
function fingerprintOf() {
  if (diff.status !== 0) return '';
  const h = crypto.createHash('sha1').update(diff.stdout);
  for (const f of untracked.stdout.split('\n').filter(Boolean)) {
    h.update(`\0${f}\0`);
    try {
      h.update(fs.readFileSync(path.join(root, f)));
    } catch {}
  }
  return h.digest('hex');
}
const fingerprint = fingerprintOf();
if (fingerprint && read(okFile) === fingerprint) process.exit(0);

function tddCheck() {
  let size = '';
  try {
    size = JSON.parse(read(path.join(dir, 'spec.json')) || '{}').size;
  } catch {}
  if (size === 'quick') return { ok: true };

  // 기록 파일이 깨졌으면 죽지 말고 실패로 막는다 (Stop 훅이 exit 1 로 죽으면 조용히 통과된다)
  let tampered;
  let changed;
  try {
    tampered = changedSinceRed(root);
    changed = changedFiles(root);
  } catch (e) {
    return { ok: false, out: `TDD 기록을 읽지 못했습니다: ${e.message}\n.harness/red.json 은 tdd.js red 만 씁니다. 지우고 test-writer 단계부터 다시 하세요.` };
  }
  if (tampered && tampered.length) {
    return { ok: false, out: `RED 이후 테스트가 바뀌었습니다: ${tampered.join(', ')}\n테스트가 아니라 구현을 고치세요. 테스트가 틀렸다면 사람에게 알리세요.` };
  }
  const tests = cfg.paths.tests || [];
  const src = changed.filter((f) => under(f, cfg.paths.source) && !under(f, tests));
  if (src.length && !changed.some((f) => under(f, tests))) {
    return { ok: false, out: `소스가 바뀌었는데 테스트 변경이 없습니다 (tdd: true):\n  ${src.join('\n  ')}\n바뀐 동작을 확인하는 테스트를 ${tests.join(', ')} 에 더하세요.` };
  }
  return { ok: true };
}

for (const { name, cmd, run } of steps) {
  const r = run();
  if (r.ok) continue;

  const fails = Number(read(failFile) || 0) + 1;
  const out = r.out.trim().split('\n').slice(-TAIL_LINES).join('\n');
  if (fails >= cfg.rubric.maxRounds) {
    save(failFile, 0);
    process.stdout.write(
      JSON.stringify({ systemMessage: `게이트(${name}) ${fails}번 연속 실패 — 자동 수정을 멈추고 사람에게 넘깁니다.\n$ ${cmd}\n${out}` }),
    );
    process.exit(0);
  }
  save(failFile, fails);
  process.stderr.write(
    `게이트 실패 (${name}, ${fails}/${cfg.rubric.maxRounds}): 끝내기 전에 고치세요.\n$ ${cmd}\n${out}\n`,
  );
  process.exit(2);
}

save(failFile, 0);
if (fingerprint) save(okFile, fingerprint);
