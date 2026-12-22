#!/usr/bin/env node
'use strict';

// 벤치마크 실행 한 건의 하네스 작업 파일을 문서 한 장으로 만든다 (지어낸 예시가 아니라 실제 산출물).
//   node bench/example.js <결과 폴더 이름>   예: cron-next-harness-2
// 결과 폴더 이름을 안 주면 평가가 가장 많이 돈(불합격 → 수정 → 합격) 실행을 고른다.

const fs = require('fs');
const path = require('path');

const R = path.join(__dirname, 'results');
const runs = fs.readdirSync(R).filter((d) => fs.existsSync(path.join(R, d, 'harness-files')));
const evalsOf = (d) => fs.readdirSync(path.join(R, d, 'harness-files')).filter((f) => /^eval-\d+\.md$/.test(f)).length;
const name = process.argv[2] || runs.sort((a, b) => evalsOf(b) - evalsOf(a))[0];
if (!name) {
  console.error('하네스 실행 결과가 없습니다');
  process.exit(1);
}
const dir = path.join(R, name);
const H = path.join(dir, 'harness-files');
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim() : '');
const result = JSON.parse(read(path.join(dir, 'result.json')));
const task = read(path.join(__dirname, 'tasks', result.task, 'TASK.md'));
const spec = JSON.parse(read(path.join(H, 'spec.json')) || '{}');
const red = JSON.parse(read(path.join(H, 'red.json')) || '{}');
const evals = fs.readdirSync(H).filter((f) => /^eval-\d+\.md$/.test(f)).sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10));
const cell = (x) => String(x).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const fence = (s, lang = '') => '```' + lang + '\n' + s + '\n```';

const out = [
  `# 실제 실행 기록: ${result.task}`,
  '',
  `[bench/results/${name}](../bench/results/${name}) 의 파일을 그대로 옮겼다. 손으로 고친 곳은 없다 (길면 앞부분만).`,
  '',
  `- 결과: 숨긴 테스트 ${result.hidden_pass}/${result.hidden_total}, ${result.seconds}초, 평가 ${evals.length}회, 에이전트가 쓴 테스트 ${result.own_test_count}개`,
  `- 평가 흐름: ${evals
    .map((f) => {
      const t = read(path.join(H, f));
      const v = (t.match(/판정:\s*(\S+)/) || [])[1] || '?';
      const sc = (t.match(/가중 점수:\s*([\d.]+)/) || [])[1];
      return `${f.replace('.md', '')} ${v}${sc ? ` ${sc}점` : ''}`;
    })
    .join(' → ')}`,
  '',
  '## 0. 요청 (TASK.md)',
  '',
  '<details><summary>펼치기</summary>',
  '',
  task,
  '',
  '</details>',
  '',
  '## 1. 계획: spec.json (기준마다 확인 명령)',
  '',
  `크기: \`${spec.size}\`, 기준 ${(spec.criteria || []).length}개`,
  '',
  '| id | 기준 | 확인 명령 |',
  '|---|---|---|',
  ...(spec.criteria || []).map((c) => {
    const v = String(c.verify).split('\n');
    const shown = v[0].length > 60 ? v[0].slice(0, 60) + '…' : v[0] + (v.length > 1 ? ' …' : '');
    return `| ${c.id} | ${cell(c.text)} | \`${cell(shown)}\` |`;
  }),
  '',
  '<details><summary>spec.json 원문</summary>',
  '',
  fence(JSON.stringify(spec, null, 2), 'json'),
  '',
  '</details>',
  '',
  '## 2. 테스트: RED 기록 (구현 전, 실패 확인)',
  '',
  `테스트 파일: ${Object.keys(red.tests || {}).map((f) => `\`${f}\``).join(', ')} · exit ${red.exit}`,
  '',
  fence((red.output || '').split('\n').slice(-15).join('\n')),
  '',
  '## 3. 평가',
  '',
  ...evals.flatMap((f) => [`### ${f}`, '', fence(read(path.join(H, f)).split('\n').slice(0, 40).join('\n')), '']),
];
const target = path.join(__dirname, '..', 'docs', 'example-run.md');
fs.writeFileSync(target, out.join('\n') + '\n');
console.log(`${target} ← ${name} (평가 ${evals.length}회)`);
