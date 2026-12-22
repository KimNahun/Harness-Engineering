#!/usr/bin/env node
'use strict';

// PreToolUse (Write|Edit|MultiEdit)
// harness.json paths.source 안의 파일은 /harness 파이프라인의 Generator 단계에서만 고친다.
// 오케스트레이터가 "이 정도는 직접 고치자"며 계획·평가를 건너뛰는 일을 막는다.
// 단계 표시는 .harness/stage 파일이다. 흐름을 지키게 하는 장치이지 보안 장치가 아니다.

const fs = require('fs');
const path = require('path');
const { FILE, projectRoot, loadForHook, relative, under, readInput } = require('./lib/config');

const input = readInput();
const root = projectRoot();
const file = (input.tool_input || {}).file_path;
if (!file) process.exit(0);

const rel = relative(root, file);
// 프로젝트 밖, 설정 파일 자체, 하네스 작업 폴더는 언제나 허용 (설정이 깨져도 고칠 수 있게)
if (rel === null || rel === FILE || under(rel, ['.harness'])) process.exit(0);

const cfg = loadForHook('block');
if (!cfg) process.exit(0);

const { source, tests = [] } = cfg.paths;
if (!under(rel, source) || under(rel, tests)) process.exit(0);

let stage = '';
try {
  stage = fs.readFileSync(path.join(root, '.harness', 'stage'), 'utf8').trim();
} catch {}
if (stage === 'generate') process.exit(0);

process.stderr.write(
  `BLOCKED: ${rel} 은(는) ${FILE} paths.source 안의 파일입니다.\n` +
    `직접 고치지 말고 /harness <요청> 으로 계획 → 생성 → 평가 흐름을 거치세요.\n` +
    `(테스트 폴더 paths.tests 는 언제나 쓸 수 있습니다.)\n`,
);
process.exit(2);
