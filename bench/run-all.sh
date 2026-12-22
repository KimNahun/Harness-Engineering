#!/usr/bin/env bash
# 전체 벤치마크: 과제 × 조건(baseline, harness) × 회차를 동시에 N 개씩 돌린다.
#   bench/run-all.sh [회차=3] [동시=4]
set -uo pipefail
B="$(cd "$(dirname "$0")" && pwd)"
reps="${1:-3}" par="${2:-4}"
export R="$B/${BENCH_OUT:-results${BENCH_ONE_MODEL:+-$BENCH_ONE_MODEL}}"
export BENCH_OUT="$(basename "$R")"
# BENCH_TASKS="a b" 면 그 과제만, BENCH_ARMS=baseline 이면 하네스 없는 쪽만 (과제가 차이를 낼 수 있는지 먼저 보는 용도)
mkdir -p "$R"
if [ -n "${BENCH_TASKS:-}" ]; then list=$(for x in $BENCH_TASKS; do echo "$B/tasks/$x/"; done); else list=$(ls -d "$B"/tasks/*/); fi
for t in $list; do
  for r in $(seq 1 "$reps"); do
    for a in ${BENCH_ARMS:-harness baseline}; do echo "$(basename "$t") $a $r"; done
  done
done | xargs -P "$par" -L 1 bash -c '"$0"/run.sh "$1" "$2" "$3" > "$R/$1-$2-$3.log" 2>&1' "$B"
node "$B/report.js" "$R" > /dev/null && echo "끝: $R"
