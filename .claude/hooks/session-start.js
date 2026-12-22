#!/usr/bin/env node
'use strict';

// SessionStart (startup·resume·compact)
// ① 하네스 도구 경로를 알린다. 프로젝트에 복사해 설치했든 플러그인으로 설치했든 같은 명령을 쓰게 한다.
// ② 진행 중인 /harness 작업이 있으면 어디까지 했는지를 새 세션 맥락에 넣는다.
// 대화 기록이 요약되거나 새 세션을 열어도 단계·회차·남은 일을 잃지 않게 한다.
// 근거는 .harness/ 의 파일들이다. 대화 기억이 아니라 파일이 기준이다.

const fs = require('fs');
const path = require('path');
const { projectRoot, FILE } = require('./lib/config');

const root = projectRoot();
const dir = path.join(root, '.harness');
const lib = path.join(__dirname, 'lib');
const examples = path.join(__dirname, '..', '..', 'examples');
const out = [];
if (fs.existsSync(path.join(root, FILE))) out.push(`하네스 도구 경로 H=${lib} (config.js·spec.js·tdd.js)`);
else out.push(`이 프로젝트에는 ${FILE} 이 없습니다. /harness-init (플러그인 설치면 /harness-engineering:harness-init) 으로 만들 수 있습니다 (예시: ${examples})`);
const has = (f) => fs.existsSync(path.join(dir, f));
const read = (f) => {
  try {
    return fs.readFileSync(path.join(dir, f), 'utf8').trim();
  } catch {
    return '';
  }
};

const active = (has('spec.json') || has('spec.md')) && !has('done');
if (!active) {
  process.stdout.write(out.join('\n') + '\n');
  process.exit(0);
}

let title = '';
try {
  title = JSON.parse(read('spec.json')).title;
} catch {}
const evals = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^eval-\d+\.md$/.test(f)).sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10)) : [];
const last = evals.length ? read(evals[evals.length - 1]).split('\n')[0] : '';
let verify = '';
try {
  const r = JSON.parse(read('verify.json')).results;
  verify = `${r.filter((x) => x.pass).length}/${r.length} 기준 통과 (실패: ${r.filter((x) => !x.pass).map((x) => x.id).join(', ') || '없음'})`;
} catch {}

const lines = [
  ...out,
  `진행 중인 /harness 작업이 있습니다: ${title || '(spec.md 참고)'}`,
  `- 단계: ${read('stage') || '단계 파일 없음 (계획 끝, 생성 전이거나 평가 중)'}`,
  has('red.json') ? '- TDD: RED 기록 있음 (테스트 잠김)' : '',
  evals.length ? `- 평가 ${evals.length}회, 마지막: ${last}` : '- 평가 전',
  verify ? `- 기준 확인: ${verify}` : '',
  '이어서 하려면 .harness/spec.md 와 마지막 eval 의 "고칠 것" 부터 읽으세요. 끝난 작업이면 .harness/done 을 만드세요.',
].filter(Boolean);
process.stdout.write(lines.join('\n') + '\n');
