'use strict';

// harness.json 읽기·검증. 하네스에서 프로젝트마다 바꾸는 파일은 harness.json 하나다.
// 훅·에이전트는 모두 이 파일만 보고 스택을 안다.

const fs = require('fs');
const path = require('path');
const { globToRegExp } = require('./glob');

const FILE = 'harness.json';

function projectRoot() {
  return process.env.CLAUDE_PROJECT_DIR || process.cwd();
}

function validate(cfg) {
  const errors = [];
  const isStrArr = (v) => Array.isArray(v) && v.every((s) => typeof s === 'string');

  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) return ['최상위는 객체여야 합니다'];
  if (typeof cfg.name !== 'string' || !cfg.name.trim()) errors.push('name: 비어 있지 않은 문자열');
  if (typeof cfg.stack !== 'string' || !cfg.stack.trim()) errors.push('stack: 비어 있지 않은 문자열');

  const p = cfg.paths || {};
  if (!isStrArr(p.source)) errors.push('paths.source: 문자열 배열 (빈 배열이면 쓰기 차단 끔)');
  if (p.tests !== undefined && !isStrArr(p.tests)) errors.push('paths.tests: 문자열 배열');

  const c = cfg.commands || {};
  for (const k of Object.keys(c)) {
    if (!['build', 'test', 'lint', 'e2e'].includes(k)) errors.push(`commands.${k}: build·lint·test·e2e만 씁니다`);
    else if (typeof c[k] !== 'string') errors.push(`commands.${k}: 문자열 (안 쓰면 빈 문자열)`);
  }

  if (!Array.isArray(cfg.checks)) errors.push('checks: 배열 (없으면 [])');
  else cfg.checks.forEach((ch, i) => {
    if (!isStrArr(ch.ext) || ch.ext.some((e) => !e.startsWith('.'))) errors.push(`checks[${i}].ext: ".swift" 같은 확장자 배열`);
    if (typeof ch.run !== 'string' || !ch.run.includes('$FILE')) errors.push(`checks[${i}].run: "$FILE"을 넣은 명령`);
  });

  if (!isStrArr(cfg.secrets)) errors.push('secrets: glob 문자열 배열');
  if (!isStrArr(cfg.rules)) errors.push('rules: 문자열 배열 (없으면 [])');
  if (cfg.tdd !== undefined && typeof cfg.tdd !== 'boolean') errors.push('tdd: true/false (실패 테스트 먼저 쓰기 강제)');
  if (cfg.tdd === true && !(c.test || '').trim()) errors.push('tdd: true 면 commands.test 가 있어야 합니다');
  if (cfg.blockCommands !== undefined) {
    if (!isStrArr(cfg.blockCommands)) errors.push('blockCommands: 정규식 문자열 배열');
    else cfg.blockCommands.forEach((r, i) => {
      try {
        new RegExp(r);
      } catch {
        errors.push(`blockCommands[${i}]: 정규식이 아닙니다`);
      }
    });
  }

  const r = cfg.rubric || {};
  if (typeof r.pass !== 'number' || r.pass <= 0 || r.pass > 10) errors.push('rubric.pass: 0 초과 10 이하 숫자');
  if (typeof r.floor !== 'number' || r.floor < 0 || r.floor > 10) errors.push('rubric.floor: 0~10 숫자 (치명 항목 하한)');
  if (!Number.isInteger(r.maxRounds) || r.maxRounds < 1) errors.push('rubric.maxRounds: 1 이상 정수');
  if (!Array.isArray(r.criteria) || r.criteria.length === 0) errors.push('rubric.criteria: 항목 1개 이상');
  else {
    let sum = 0;
    r.criteria.forEach((cr, i) => {
      if (typeof cr.name !== 'string' || !cr.name) errors.push(`rubric.criteria[${i}].name: 문자열`);
      if (typeof cr.weight !== 'number' || cr.weight <= 0) errors.push(`rubric.criteria[${i}].weight: 양수`);
      else sum += cr.weight;
      if (typeof cr.check !== 'string' || !cr.check) errors.push(`rubric.criteria[${i}].check: 무엇을 보고 채점하는지`);
      if (cr.critical !== undefined && typeof cr.critical !== 'boolean') errors.push(`rubric.criteria[${i}].critical: true/false`);
    });
    if (sum !== 100) errors.push(`rubric.criteria 가중치 합: 100이어야 합니다 (지금 ${sum})`);
  }
  return errors;
}

// 설정이 없으면 null (하네스를 아직 안 붙인 프로젝트: 훅은 아무것도 막지 않는다).
// 설정이 깨졌으면 예외를 던진다: 조용히 넘어가면 훅이 꺼진 줄 모른다.
function load(root = projectRoot()) {
  const file = path.join(root, FILE);
  if (!fs.existsSync(file)) return null;
  const cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
  const errors = validate(cfg);
  if (errors.length) throw new Error(`${FILE} 설정 오류:\n- ${errors.join('\n- ')}`);
  return cfg;
}

// 프로젝트 기준 상대 경로. 프로젝트 밖이면 null.
function relative(root, file) {
  const rel = path.relative(root, path.resolve(root, file)).split(path.sep).join('/');
  return rel.startsWith('..') || path.isAbsolute(rel) ? null : rel;
}

// rel 이 dirs 중 하나의 아래에 있는가. "src/**/__tests__/" 처럼 glob 도 된다.
function under(rel, dirs = []) {
  return dirs.some((d) => {
    if (d.includes('*')) return globToRegExp(d.replace(/\/*$/, '/**')).test(rel);
    const dir = d.replace(/\/+$/, '');
    return dir === '' || dir === '.' || rel === dir || rel.startsWith(dir + '/');
  });
}

function readInput() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

// 훅에서 쓰는 load. 설정이 깨졌을 때 block이면 exit 2(Claude에게 오류를 보여 주고 막음),
// warn이면 사용자에게 알리고 통과(Stop 훅이 무한히 막지 않게).
function loadForHook(onError = 'block') {
  try {
    return load();
  } catch (e) {
    if (onError === 'warn') {
      process.stdout.write(JSON.stringify({ systemMessage: e.message }));
      process.exit(0);
    }
    process.stderr.write(e.message + '\n');
    process.exit(2);
  }
}

module.exports = { FILE, projectRoot, validate, load, loadForHook, relative, under, readInput };

// node .claude/hooks/lib/config.js [파일...] : 설정 검증 (CI·설치 스크립트에서 씀)
if (require.main === module) {
  const files = process.argv.slice(2);
  if (!files.length) files.push(path.join(projectRoot(), FILE));
  let failed = 0;
  for (const f of files) {
    let errors;
    try {
      errors = validate(JSON.parse(fs.readFileSync(f, 'utf8')));
    } catch (e) {
      errors = [e.message];
    }
    if (errors.length) {
      failed++;
      console.error(`✗ ${f}\n  - ${errors.join('\n  - ')}`);
    } else {
      console.log(`✓ ${f}`);
    }
  }
  process.exit(failed ? 1 : 0);
}
