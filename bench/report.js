#!/usr/bin/env node
'use strict';

// bench/results/*/result.json 을 모아 RESULTS.md 와 chart.svg 를 만든다.
//   node bench/report.js
// 숫자는 실행 결과 파일에서만 온다. 손으로 고치지 않는다.

const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'results');
const rows = fs
  .readdirSync(dir)
  .map((d) => path.join(dir, d, 'result.json'))
  .filter((f) => fs.existsSync(f))
  .map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
if (!rows.length) {
  console.error('결과가 없습니다: bench/run.sh 를 먼저 돌리세요');
  process.exit(1);
}

const arms = ['baseline', 'harness'];
const tasks = [...new Set(rows.map((r) => r.task))].sort();
const pick = (task, arm) => rows.filter((r) => r.task === task && r.arm === arm);
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const rate = (rs) => mean(rs.map((r) => (r.hidden_total ? r.hidden_pass / r.hidden_total : 0)));
const pct = (x) => (Number.isNaN(x) ? '-' : `${(x * 100).toFixed(1)}%`);
const perfect = (rs) => rs.filter((r) => r.hidden_total && r.hidden_pass === r.hidden_total).length;
const fmt = (x, d = 1) => (Number.isNaN(x) || x === null ? '-' : x.toFixed(d));

const lines = [];
lines.push('# 벤치마크 결과', '');
lines.push(`- 실행: ${rows.length}회 (과제 ${tasks.length}개 × 하네스 없음/있음 × 회차)`);
lines.push(`- 모델: ${[...new Set(rows.map((r) => r.model))].join(', ')} (두 조건 같은 메인 모델, 하네스 쪽 하위 에이전트는 각 정의대로)`);
lines.push('- 점수: 에이전트가 볼 수 없는 숨긴 테스트 통과율. 방법은 [README](README.md)', '');
lines.push('## 과제별', '');
lines.push('| 과제 | 없음: 숨긴 테스트 | 있음: 숨긴 테스트 | 없음: 만점 | 있음: 만점 | 없음: 초 | 있음: 초 | 없음: 비용 | 있음: 비용 |');
lines.push('|---|---|---|---|---|---|---|---|---|');
for (const t of tasks) {
  const [b, h] = arms.map((a) => pick(t, a));
  lines.push(
    `| ${t} | ${pct(rate(b))} | ${pct(rate(h))} | ${perfect(b)}/${b.length} | ${perfect(h)}/${h.length} | ` +
      `${fmt(mean(b.map((r) => r.seconds)), 0)} | ${fmt(mean(h.map((r) => r.seconds)), 0)} | ` +
      `$${fmt(mean(b.map((r) => r.cost_usd ?? NaN)), 2)} | $${fmt(mean(h.map((r) => r.cost_usd ?? NaN)), 2)} |`,
  );
}
const [B, H] = arms.map((a) => rows.filter((r) => r.arm === a));
lines.push('', '## 전체', '');
lines.push('| | 하네스 없음 | 하네스 있음 |', '|---|---|---|');
lines.push(`| 숨긴 테스트 평균 통과율 | ${pct(rate(B))} | ${pct(rate(H))} |`);
lines.push(`| 만점(숨긴 테스트 전부 통과) 실행 | ${perfect(B)}/${B.length} | ${perfect(H)}/${H.length} |`);
lines.push(`| 에이전트가 쓴 테스트 수 (평균) | ${fmt(mean(B.map((r) => r.own_test_count)))} | ${fmt(mean(H.map((r) => r.own_test_count)))} |`);
lines.push(`| 시간 (평균 초) | ${fmt(mean(B.map((r) => r.seconds)), 0)} | ${fmt(mean(H.map((r) => r.seconds)), 0)} |`);
lines.push(`| 비용 (평균, API 환산 USD) | ${fmt(mean(B.map((r) => r.cost_usd ?? NaN)), 2)} | ${fmt(mean(H.map((r) => r.cost_usd ?? NaN)), 2)} |`);
lines.push(`| 실패·시간 초과 실행 | ${B.filter((r) => r.exit !== 0 || r.is_error).length} | ${H.filter((r) => r.exit !== 0 || r.is_error).length} |`);
lines.push('', '![과제별 숨긴 테스트 통과율](chart.svg)', '');
lines.push('## 실행별 원본', '', '`results/<과제>-<조건>-<회차>/` 에 Claude 출력(claude.json), 숨긴 테스트 출력(hidden.txt), 최종 diff, 하네스 작업 파일(spec·RED·평가)이 그대로 있다.', '');
fs.writeFileSync(path.join(__dirname, 'RESULTS.md'), lines.join('\n'));

// 막대 그래프 (외부 패키지 없이 SVG 직접)
const W = 760, rowH = 34, top = 40, left = 150, barMax = 520;
const Hh = top + tasks.length * rowH + 40;
const color = { baseline: '#9aa5b1', harness: '#2563eb' };
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" font-family="sans-serif" font-size="12">`;
svg += `<rect width="100%" height="100%" fill="#fff"/>`;
svg += `<text x="${left}" y="20" font-size="13" font-weight="bold">숨긴 테스트 통과율 (과제별 평균)</text>`;
svg += `<rect x="${left + 300}" y="10" width="10" height="10" fill="${color.baseline}"/><text x="${left + 314}" y="19">하네스 없음</text>`;
svg += `<rect x="${left + 400}" y="10" width="10" height="10" fill="${color.harness}"/><text x="${left + 414}" y="19">하네스 있음</text>`;
tasks.forEach((t, i) => {
  const y = top + i * rowH;
  svg += `<text x="${left - 8}" y="${y + 18}" text-anchor="end">${t}</text>`;
  arms.forEach((a, j) => {
    const v = rate(pick(t, a));
    const w = Number.isNaN(v) ? 0 : v * barMax;
    svg += `<rect x="${left}" y="${y + j * 13}" width="${w.toFixed(1)}" height="11" fill="${color[a]}"/>`;
    svg += `<text x="${left + w + 4}" y="${y + j * 13 + 10}" font-size="10">${pct(v)}</text>`;
  });
});
svg += `<line x1="${left}" y1="${top - 4}" x2="${left}" y2="${top + tasks.length * rowH}" stroke="#333"/>`;
svg += '</svg>\n';
fs.writeFileSync(path.join(__dirname, 'chart.svg'), svg);
console.log(lines.join('\n'));
