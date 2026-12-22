'use strict';

// .harness/spec.json — 기계로 확인할 수 있는 명세.
// 수용 기준마다 verify 명령을 붙여 "다 됐다"를 말이 아니라 명령 결과로 판단한다.
// planner 가 쓰고, 생성 단계에서는 잠긴다(guard-write). 결과는 spec 을 고치지 않고 verify.json 에 따로 남긴다.
//
//   node spec.js check            spec.json 형식 검사
//   node spec.js verify           기준별 verify 명령 실행 → .harness/verify.json, 하나라도 실패면 exit 1

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { projectRoot } = require('./config');

const TIMEOUT_MS = 5 * 60 * 1000;

function validateSpec(spec) {
  const errors = [];
  if (!spec || typeof spec !== 'object') return ['최상위는 객체여야 합니다'];
  if (typeof spec.title !== 'string' || !spec.title) errors.push('title: 요청 요약 한 줄');
  if (!['quick', 'full'].includes(spec.size)) errors.push('size: "quick" 또는 "full"');
  if (!Array.isArray(spec.criteria) || spec.criteria.length === 0) errors.push('criteria: 수용 기준 1개 이상');
  else {
    const ids = new Set();
    spec.criteria.forEach((c, i) => {
      if (typeof c.id !== 'string' || !/^C\d+$/.test(c.id)) errors.push(`criteria[${i}].id: "C1" 형식`);
      else if (ids.has(c.id)) errors.push(`criteria[${i}].id: ${c.id} 중복`);
      else ids.add(c.id);
      if (typeof c.text !== 'string' || !c.text) errors.push(`criteria[${i}].text: 참·거짓을 가를 수 있는 문장`);
      if (typeof c.verify !== 'string' || !c.verify.trim()) errors.push(`criteria[${i}].verify: 통과하면 exit 0 인 셸 명령`);
    });
  }
  for (const k of ['outOfScope', 'risks', 'questions']) {
    if (spec[k] !== undefined && !Array.isArray(spec[k])) errors.push(`${k}: 배열`);
  }
  return errors;
}

function specPath(root = projectRoot()) {
  return path.join(root, '.harness', 'spec.json');
}

function readSpec(root = projectRoot()) {
  const spec = JSON.parse(fs.readFileSync(specPath(root), 'utf8'));
  const errors = validateSpec(spec);
  if (errors.length) throw new Error(`spec.json 형식 오류:\n- ${errors.join('\n- ')}`);
  return spec;
}

function verify(root = projectRoot()) {
  const spec = readSpec(root);
  const results = spec.criteria.map((c) => {
    const r = spawnSync('sh', ['-c', c.verify], { cwd: root, encoding: 'utf8', timeout: TIMEOUT_MS });
    const tail = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-15).join('\n');
    return { id: c.id, text: c.text, pass: r.status === 0, exit: r.status, tail: r.error ? r.error.message : tail };
  });
  fs.writeFileSync(path.join(root, '.harness', 'verify.json'), JSON.stringify({ at: new Date().toISOString(), results }, null, 2));
  return results;
}

module.exports = { validateSpec, readSpec, verify, specPath };

if (require.main === module) {
  const cmd = process.argv[2];
  try {
    if (cmd === 'check') {
      readSpec();
      console.log('✓ spec.json');
    } else if (cmd === 'verify') {
      const results = verify();
      for (const r of results) console.log(`${r.pass ? '✓' : '✗'} ${r.id} ${r.text}${r.pass ? '' : `\n    exit ${r.exit}\n    ${r.tail.split('\n').join('\n    ')}`}`);
      const failed = results.filter((r) => !r.pass).length;
      console.log(`\n${results.length - failed}/${results.length} 통과`);
      process.exit(failed ? 1 : 0);
    } else {
      console.error('사용: node spec.js check | verify');
      process.exit(2);
    }
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
