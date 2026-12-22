'use strict';

// TDD 기록. harness.json 의 tdd 가 true 일 때 쓴다.
//
//   node tdd.js red     테스트를 돌려 "실패함"을 확인하고 기록 (.harness/red.json)
//                       실패하지 않으면 기록하지 않는다: 통과하는 테스트는 아무것도 증명하지 못한다
//   node tdd.js check   RED 이후 테스트 파일이 바뀌었는지 확인 (바뀌었으면 exit 1)
//
// 기록하는 테스트 파일 = paths.tests 안에서 HEAD 대비 새로 생기거나 바뀐 파일.
// 구현 단계에서 테스트를 고쳐 통과시키는 일을 막으려고 내용 해시를 남긴다.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { projectRoot, load, under } = require('./config');

const redPath = (root) => path.join(root, '.harness', 'red.json');
const hash = (file) => crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');

function changedTests(root, cfg) {
  const r = spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) throw new Error('git 저장소가 아니라 바뀐 테스트 파일을 찾을 수 없습니다');
  return r.stdout
    .split('\n')
    .filter(Boolean)
    .map((l) => l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop())
    .filter((f) => under(f, cfg.paths.tests || []) && fs.existsSync(path.join(root, f)));
}

function red(root = projectRoot()) {
  const cfg = load(root);
  if (!cfg || !cfg.tdd) throw new Error('harness.json 의 tdd 가 true 가 아닙니다');
  const files = changedTests(root, cfg);
  if (files.length === 0) throw new Error(`paths.tests(${(cfg.paths.tests || []).join(', ')}) 안에 새로 쓴 테스트가 없습니다`);
  const r = spawnSync('sh', ['-c', cfg.commands.test], { cwd: root, encoding: 'utf8', timeout: 10 * 60 * 1000 });
  const tail = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-30).join('\n');
  if (r.status === 0) {
    throw new Error(`테스트가 이미 통과합니다. RED 가 아닙니다: 새 테스트가 아직 없는 동작을 확인하는지 보세요.\n${tail}`);
  }
  const record = {
    at: new Date().toISOString(),
    command: cfg.commands.test,
    exit: r.status,
    output: tail,
    tests: Object.fromEntries(files.map((f) => [f, hash(path.join(root, f))])),
  };
  fs.mkdirSync(path.dirname(redPath(root)), { recursive: true });
  fs.writeFileSync(redPath(root), JSON.stringify(record, null, 2));
  return record;
}

// RED 이후 바뀌거나 사라진 테스트 파일 목록. 기록이 없으면 null.
function changedSinceRed(root = projectRoot()) {
  if (!fs.existsSync(redPath(root))) return null;
  const { tests } = JSON.parse(fs.readFileSync(redPath(root), 'utf8'));
  return Object.entries(tests)
    .filter(([f, h]) => !fs.existsSync(path.join(root, f)) || hash(path.join(root, f)) !== h)
    .map(([f]) => f);
}

module.exports = { red, changedSinceRed, redPath };

if (require.main === module) {
  const cmd = process.argv[2];
  try {
    if (cmd === 'red') {
      const rec = red();
      console.log(`✓ RED 기록: 새 테스트 파일 ${Object.keys(rec.tests).length}개, 테스트 실패 확인 (exit ${rec.exit})\n  ${Object.keys(rec.tests).join('\n  ')}`);
    } else if (cmd === 'check') {
      const changed = changedSinceRed();
      if (changed === null) {
        console.error('RED 기록이 없습니다 (.harness/red.json)');
        process.exit(1);
      }
      if (changed.length) {
        console.error(`✗ RED 이후 테스트가 바뀌었습니다:\n  ${changed.join('\n  ')}\n테스트를 고쳐 통과시키면 안 됩니다. RED 때 내용으로 되돌리세요.
테스트 자체가 틀렸다고 판단되면 고치지 말고 사람에게 알리세요.`);
        process.exit(1);
      }
      console.log('✓ RED 이후 테스트 변경 없음');
    } else {
      console.error('사용: node tdd.js red | check');
      process.exit(2);
    }
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
