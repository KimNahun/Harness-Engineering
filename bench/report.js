#!/usr/bin/env node
"use strict";

// bench/results*/ 의 result.json 을 모아 RESULTS.md 와 chart-<설정>.svg 를 만든다.
//   node bench/report.js
// 설정마다 결과 폴더 하나: results (메인 opus, 하위 에이전트는 정의대로), results-<모델> (전부 그 모델).
// 숫자는 실행 결과 파일에서만 온다. 손으로 고치지 않는다.

const fs = require("fs");
const path = require("path");

const configs = fs
  .readdirSync(__dirname)
  .filter(
    (d) =>
      /^results(-.+)?$/.test(d) &&
      fs.statSync(path.join(__dirname, d)).isDirectory(),
  )
  .sort();
const load = (d) =>
  fs
    .readdirSync(path.join(__dirname, d))
    .map((x) => path.join(__dirname, d, x, "result.json"))
    .filter((f) => fs.existsSync(f))
    .map((f) => JSON.parse(fs.readFileSync(f, "utf8")));

const arms = ["baseline", "harness"];
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const rate = (rs) =>
  mean(rs.map((r) => (r.hidden_total ? r.hidden_pass / r.hidden_total : 0)));
const pct = (x) => (Number.isNaN(x) ? "-" : `${(x * 100).toFixed(1)}%`);
const perfect = (rs) =>
  rs.filter((r) => r.hidden_total && r.hidden_pass === r.hidden_total).length;
const fmt = (x, d = 1) => (Number.isNaN(x) ? "-" : x.toFixed(d));
const avg = (rs, k) =>
  mean(rs.map((r) => r[k]).filter((x) => typeof x === "number"));

function chart(rows, tasks, file, title) {
  const pick = (t, a) => rows.filter((r) => r.task === t && r.arm === a);
  const W = 760;
  const rowH = 34;
  const top = 40;
  const left = 150;
  const barMax = 520;
  const color = { baseline: "#9aa5b1", harness: "#2563eb" };
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${top + tasks.length * rowH + 20}" font-family="sans-serif" font-size="12">`;
  svg += '<rect width="100%" height="100%" fill="#fff"/>';
  svg += `<text x="10" y="20" font-size="13" font-weight="bold">${title}</text>`;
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
  svg += `<line x1="${left}" y1="${top - 4}" x2="${left}" y2="${top + tasks.length * rowH}" stroke="#333"/></svg>\n`;
  fs.writeFileSync(path.join(__dirname, file), svg);
}

const lines = [
  "# 벤치마크 결과",
  "",
  "방법: [README](README.md). 숫자는 `results*/` 의 실행 결과 파일에서 report.js 가 만든다. 손으로 고치지 않는다.",
  "",
];
for (const d of configs) {
  const rows = load(d);
  if (!rows.length) continue;
  const tasks = [...new Set(rows.map((r) => r.task))].sort();
  const pick = (t, a) => rows.filter((r) => r.task === t && r.arm === a);
  const models = [...new Set(rows.map((r) => r.model))].join(", ");
  const title =
    d === "results"
      ? `기본 과제 8개 · 메인 ${models} (하위 에이전트는 정의대로)`
      : d === "results-edge"
        ? `경계 사례가 많은 과제 · 메인 ${models} (하위 에이전트는 정의대로)`
        : d === "results-hard"
          ? `사전 확인 (하네스 없는 쪽만) · 메인 ${models}`
          : d === "results-hard-haiku"
            ? `사전 확인 (하네스 없는 쪽만) · 모든 에이전트 ${models}`
            : d === "results-edge-haiku"
              ? `경계 사례가 많은 과제 · 모든 에이전트 ${models}`
              : `모든 에이전트 ${models}`;
  const svgFile = `chart-${d}.svg`;
  const [B, H] = arms.map((a) => rows.filter((r) => r.arm === a));
  lines.push(`## ${title}`, "");
  lines.push(
    `실행 ${rows.length}회 · 과제 ${tasks.length}개 · 결과 폴더 [${d}/](${d}/)`,
    "",
  );
  lines.push("| | 하네스 없음 | 하네스 있음 |", "|---|---|---|");
  lines.push(`| 숨긴 테스트 평균 통과율 | ${pct(rate(B))} | ${pct(rate(H))} |`);
  lines.push(
    `| 만점 실행 (숨긴 테스트 전부 통과) | ${perfect(B)}/${B.length} | ${perfect(H)}/${H.length} |`,
  );
  lines.push(
    `| 에이전트가 쓴 테스트 수 (평균) | ${fmt(avg(B, "own_test_count"))} | ${fmt(avg(H, "own_test_count"))} |`,
  );
  lines.push(
    `| 시간 (평균 초) | ${fmt(avg(B, "seconds"), 0)} | ${fmt(avg(H, "seconds"), 0)} |`,
  );
  lines.push(
    `| 비용 (평균, API 환산 USD) | ${fmt(avg(B, "cost_usd"), 2)} | ${fmt(avg(H, "cost_usd"), 2)} |`,
  );
  lines.push(
    `| 실패·시간 초과 실행 | ${B.filter((r) => r.exit !== 0 || r.is_error).length} | ${H.filter((r) => r.exit !== 0 || r.is_error).length} |`,
  );
  lines.push("", `![${title}](${svgFile})`, "");
  lines.push("<details><summary>과제별</summary>", "");
  lines.push(
    "| 과제 | 없음 | 있음 | 없음 만점 | 있음 만점 | 없음 초 | 있음 초 | 없음 비용 | 있음 비용 |",
  );
  lines.push("|---|---|---|---|---|---|---|---|---|");
  for (const t of tasks) {
    const [b, h] = arms.map((a) => pick(t, a));
    lines.push(
      `| ${t} | ${pct(rate(b))} | ${pct(rate(h))} | ${perfect(b)}/${b.length} | ${perfect(h)}/${h.length} | ` +
        `${fmt(avg(b, "seconds"), 0)} | ${fmt(avg(h, "seconds"), 0)} | $${fmt(avg(b, "cost_usd"), 2)} | $${fmt(avg(h, "cost_usd"), 2)} |`,
    );
  }
  lines.push("", "</details>", "");
  chart(rows, tasks, svgFile, title);
}
lines.push(
  "## 실행별 원본",
  "",
  "`results*/<과제>-<조건>-<회차>/` 에 Claude 출력(claude.json), 숨긴 테스트 출력(hidden.txt), 에이전트 테스트 출력(own.txt), 최종 diff, 하네스 작업 파일(spec·RED·평가)이 그대로 있다.",
  "",
);
fs.writeFileSync(path.join(__dirname, "RESULTS.md"), lines.join("\n"));
console.log(lines.join("\n"));
