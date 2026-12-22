#!/usr/bin/env bash
# 과제 하나를 한 번 돌리고 숨긴 테스트로 채점한다.
#   bench/run.sh <과제> <baseline|harness> <회차>
# 두 조건 모두 같은 TASK.md·시작 코드·모델(--model)로 돈다. 다른 것은 하네스 설치 여부와 첫 명령뿐.
# 사용자 설정(전역 훅·플러그인)과 MCP 는 빼고 돈다 (--setting-sources project,local, --strict-mcp-config).
# 숨긴 테스트는 실행이 끝난 뒤에만 쓰고, 작업 폴더에는 넣지 않는다.
set -uo pipefail

task="$1" arm="$2" rep="$3"
B="$(cd "$(dirname "$0")" && pwd)"
T="$B/tasks/$task"
MODEL="${BENCH_MODEL:-opus}"
# BENCH_ONE_MODEL=<모델 id> 면 메인·하위 에이전트를 전부 그 모델로 고정한다 (모델 차이를 빼고 하네스만 비교).
# 에이전트 정의의 opus·sonnet·haiku 별칭이 모두 그 모델을 가리키게 하고, 결과는 results-<모델>/ 에 둔다.
RESULTS="$B/${BENCH_OUT:-results}"
if [ -n "${BENCH_ONE_MODEL:-}" ]; then
  MODEL="$BENCH_ONE_MODEL"
  export CLAUDE_CODE_SUBAGENT_MODEL="$MODEL" ANTHROPIC_DEFAULT_OPUS_MODEL="$MODEL" ANTHROPIC_DEFAULT_SONNET_MODEL="$MODEL" ANTHROPIC_DEFAULT_HAIKU_MODEL="$MODEL"
  RESULTS="$B/${BENCH_OUT:-results-$MODEL}"
fi
lang=$(node -p "require('$T/meta.json').lang")
id="$task-$arm-$rep"
out="$RESULTS/$id"
mkdir -p "$out"
W="$(mktemp -d)/$task"

cp -R "$T/starter" "$W" && cp "$T/TASK.md" "$W/"
cd "$W" && git init -q && git config user.email bench@example.com && git config user.name bench
git add -A && git commit -qm start && git tag start

if [ "$arm" = harness ]; then
  cp "$B/harness-$lang.json" harness.json
  "$B/../install.sh" "$W" >/dev/null
  git add -A && git commit -qm harness
  prompt="/harness TASK.md 의 요구사항을 구현"
else
  prompt="TASK.md 의 요구사항을 구현하세요."
fi

start=$(date +%s)
timeout "${BENCH_TIMEOUT:-2700}" claude -p "$prompt" --model "$MODEL" --output-format json \
  --dangerously-skip-permissions --setting-sources project,local --strict-mcp-config \
  --no-session-persistence > "$out/claude.json" 2> "$out/claude.err"
code=$?
end=$(date +%s)

# 채점: 숨긴 테스트
if [ "$lang" = node ]; then
  TARGET="$W" node --test --test-reporter=tap "$T"/hidden/*.js > "$out/hidden.txt" 2>&1
  pass=$(grep -E '^# pass ' "$out/hidden.txt" | awk '{print $3}'); total=$(grep -E '^# tests ' "$out/hidden.txt" | awk '{print $3}')
  (cd "$W" && node --test > "$out/own.txt" 2>&1); own=$?
  owncount=$(grep -E '^ℹ tests ' "$out/own.txt" | awk '{print $3}')
else
  TARGET="$W" python3 -m unittest discover -s "$T/hidden" -p 'test_*.py' > "$out/hidden.txt" 2>&1
  total=$(grep -E '^Ran [0-9]+ test' "$out/hidden.txt" | awk '{print $2}')
  bad=$(grep -oE '(failures|errors)=[0-9]+' "$out/hidden.txt" | awk -F= '{s+=$2} END {print s+0}')
  pass=$(( ${total:-0} - bad ))
  (cd "$W" && python3 -m unittest discover -s tests -t . > "$out/own.txt" 2>&1); own=$?
  owncount=$(grep -E '^Ran [0-9]+ test' "$out/own.txt" | awk '{print $2}')
fi

# 결과물 보관: 최종 소스·테스트, 하네스 작업 파일
mkdir -p "$out/final" && (cd "$W" && git add -A >/dev/null 2>&1; git diff --cached --stat start -- . ':!.claude' ':!harness.json' ':!.gitignore' > "$out/final/diffstat.txt"; git diff --cached start -- . ':!.claude' ':!harness.json' ':!.gitignore' > "$out/final/diff.patch")
[ -d "$W/.harness" ] && cp -R "$W/.harness" "$out/harness-files"

node -e '
const fs = require("fs");
let c = {}; try { c = JSON.parse(fs.readFileSync(process.argv[1], "utf8")); } catch {}
const r = {
  task: process.argv[2], arm: process.argv[3], rep: +process.argv[4], model: process.argv[5],
  exit: +process.argv[6], seconds: +process.argv[7],
  hidden_pass: +process.argv[8] || 0, hidden_total: +process.argv[9] || 0,
  own_tests_green: process.argv[10] === "0", own_test_count: +process.argv[11] || 0,
  cost_usd: c.total_cost_usd ?? null, turns: c.num_turns ?? null, is_error: c.is_error ?? null,
};
fs.writeFileSync(process.argv[12], JSON.stringify(r, null, 2) + "\n");
console.log(JSON.stringify(r));
' "$out/claude.json" "$task" "$arm" "$rep" "$MODEL" "$code" "$((end - start))" "${pass:-0}" "${total:-0}" "$own" "${owncount:-0}" "$out/result.json"
