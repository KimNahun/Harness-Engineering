'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');

test('시연 스크립트: 막을 곳은 막고, 기준을 통과하고, 몰래 고친 테스트를 잡는다', () => {
  // node --test 가 자식에게 넘기는 NODE_TEST_CONTEXT 를 지운다. 남아 있으면 시연 안의 node --test 가
  // 결과를 부모 테스트로 보내 버려 실패해야 할 테스트가 exit 0 이 된다.
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync('bash', [path.join(ROOT, 'scripts', 'demo-tdd.sh')], { encoding: 'utf8', env });
  const out = r.stdout;
  assert.strictEqual((out.match(/✗ BLOCKED/g) || []).length, 3, out);
  assert.match(out, /RED 기록/);
  assert.match(out, /2\/2 통과/);
  assert.match(out, /RED 이후 테스트가 바뀌었습니다[\s\S]*\(stop-gate exit 2\)/);
  assert.match(out, /6\. 원래 테스트로 되돌리면 통과\n\(stop-gate exit 0\)/);

  // README·docs 에 붙인 출력이 지어낸 것이 아니게: 문서의 코드 블록 = 지금 실행 결과
  const doc = fs.readFileSync(path.join(ROOT, 'docs', 'demo-tdd.md'), 'utf8');
  const block = doc.slice(doc.indexOf('```\n') + 4, doc.lastIndexOf('```'));
  assert.strictEqual(block.trim(), out.trim());
});
