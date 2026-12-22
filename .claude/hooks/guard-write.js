#!/usr/bin/env node
'use strict';

// PreToolUse (Write|Edit|MultiEdit)
// 단계(.harness/stage)에 따라 쓸 수 있는 파일을 나눈다. 흐름을 지키게 하는 장치이지 보안 장치가 아니다.
//
//   단계 없음   소스(paths.source) 쓰기 차단 → /harness 로 계획·평가를 거치게
//   test       테스트만 (TDD: test-writer 가 실패 테스트를 쓰는 단계)
//   generate   소스 쓰기 허용. 단, 명세·RED·검증 기록은 잠금
//              TDD 면 테스트도 잠금(고쳐서 통과시키지 못하게), RED 기록이 있어야 소스 쓰기 가능
//
// 소스 밖, harness.json, .harness/ 작업 파일(잠긴 것 제외)은 언제나 허용 → 설정이 깨져도 고칠 수 있다.

const fs = require('fs');
const path = require('path');
const { FILE, projectRoot, loadForHook, relative, under, readInput } = require('./lib/config');

const LOCKED_IN_GENERATE = ['.harness/spec.json', '.harness/red.json', '.harness/verify.json'];

const input = readInput();
const root = projectRoot();
const file = (input.tool_input || {}).file_path;
if (!file) process.exit(0);

const rel = relative(root, file);
if (rel === null || rel === FILE) process.exit(0);

const read = (p) => {
  try {
    return fs.readFileSync(path.join(root, p), 'utf8').trim();
  } catch {
    return '';
  }
};
const stage = read('.harness/stage');
const block = (msg) => {
  process.stderr.write(`BLOCKED: ${rel}\n${msg}\n`);
  process.exit(2);
};

if (under(rel, ['.harness'])) {
  if (stage === 'generate' && LOCKED_IN_GENERATE.includes(rel)) {
    block('생성 단계에서는 명세·RED·검증 기록을 바꿀 수 없습니다. 기준이 틀렸으면 멈추고 사람에게 알리세요.');
  }
  process.exit(0);
}

const cfg = loadForHook('block');
if (!cfg) process.exit(0);

const { source, tests = [] } = cfg.paths;

if (under(rel, tests)) {
  if (cfg.tdd && stage === 'generate') {
    block('TDD: RED 때 쓴 테스트는 구현 단계에서 고칠 수 없습니다. 테스트가 아니라 구현을 고치세요.\n테스트가 틀렸다고 판단되면 멈추고 사람에게 알리세요.');
  }
  process.exit(0);
}

if (!under(rel, source)) process.exit(0);

if (stage !== 'generate') {
  block(
    `${FILE} paths.source 안의 파일입니다. 직접 고치지 말고 /harness <요청> 으로 계획 → 생성 → 평가를 거치세요.` +
      (stage === 'test' ? '\n지금은 테스트 작성 단계라 테스트 폴더만 쓸 수 있습니다.' : ''),
  );
}

if (cfg.tdd) {
  let size = '';
  try {
    size = JSON.parse(read('.harness/spec.json') || '{}').size;
  } catch {}
  if (size !== 'quick' && !fs.existsSync(path.join(root, '.harness', 'red.json'))) {
    block('TDD: 실패하는 테스트를 먼저 쓰고 RED 를 기록해야 소스를 고칠 수 있습니다.\n순서: test-writer 가 테스트 작성 → node <하네스>/lib/tdd.js red → 구현.');
  }
}
