#!/usr/bin/env bash
# 하네스를 프로젝트에 붙인다.
#   ./install.sh <프로젝트 폴더> [예시 이름]
#   예: ./install.sh ~/work/my-app flutter
# 예시 이름은 examples/ 의 파일 이름 (swift-ios, flutter, typescript-react, java-spring, python-fastapi, writing).
# 하는 일: .claude/ 의 에이전트·명령·훅 복사, harness.json 만들기, .gitignore 에 .harness/ 추가, 설정 검증.
set -euo pipefail

src="$(cd "$(dirname "$0")" && pwd)"
dst="${1:?사용법: ./install.sh <프로젝트 폴더> [예시 이름]}"
example="${2:-}"

[ -d "$dst" ] || { echo "폴더가 없습니다: $dst" >&2; exit 1; }
command -v node >/dev/null || { echo "node 가 필요합니다 (훅이 node 로 돈다)" >&2; exit 1; }

# 이미 있는 설정을 덮어쓰지 않는다
for f in .claude/settings.json .claude/CLAUDE.md; do
  if [ -e "$dst/$f" ]; then
    echo "$dst/$f 가 이미 있습니다. $src/$f 의 내용을 직접 합쳐 주세요." >&2
    exit 1
  fi
done

mkdir -p "$dst/.claude"
cp -R "$src/.claude/agents" "$src/.claude/commands" "$src/.claude/hooks" "$dst/.claude/"
cp "$src/.claude/settings.json" "$src/.claude/CLAUDE.md" "$dst/.claude/"

if [ -e "$dst/harness.json" ]; then
  echo "harness.json 은 이미 있어 그대로 둡니다."
elif [ -n "$example" ]; then
  [ -f "$src/examples/$example.json" ] || { echo "예시가 없습니다: $example ($(ls "$src/examples" | sed 's/.json//' | tr '\n' ' '))" >&2; exit 1; }
  cp "$src/examples/$example.json" "$dst/harness.json"
else
  cp "$src/examples/typescript-react.json" "$dst/harness.json"
  echo "예시를 고르지 않아 typescript-react 를 넣었습니다. stack·paths·commands 를 프로젝트에 맞게 고치세요."
fi

touch "$dst/.gitignore"
grep -qxF '.harness/' "$dst/.gitignore" || printf '\n# Harness Engineering 작업 파일\n.harness/\n' >> "$dst/.gitignore"

node "$dst/.claude/hooks/lib/config.js" "$dst/harness.json"
echo "끝. $dst 에서 claude 를 실행하고 /harness <요청> 으로 시작하세요."
