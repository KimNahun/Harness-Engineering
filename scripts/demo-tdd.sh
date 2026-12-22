#!/usr/bin/env bash
# TDD 흐름에서 훅이 무엇을 막고 통과시키는지 실제로 돌려 보여 준다. Claude 없이 훅만 부른다.
#   ./scripts/demo-tdd.sh            → 임시 폴더에서 실행, 출력은 docs/demo-tdd.md 와 같다
# 에이전트가 Write 도구를 쓰는 순간을 훅 입력(JSON)으로 흉내 낸다. 판정은 실제 훅이 한다.
set -uo pipefail

H="$(cd "$(dirname "$0")/.." && pwd)/.claude/hooks"
P="$(mktemp -d)"
export CLAUDE_PROJECT_DIR="$P"
cd "$P"

step() { printf '\n### %s\n' "$*"; }
# 에이전트가 파일을 쓰려 할 때: 훅 판정 → 허용이면 실제로 쓴다
write() {
  local file="$1" body="$2" out code
  out=$(printf '{"tool_name":"Write","tool_input":{"file_path":"%s/%s"}}' "$P" "$file" | node "$H/guard-write.js" 2>&1); code=$?
  if [ $code -eq 0 ]; then mkdir -p "$(dirname "$file")"; printf '%s\n' "$body" > "$file"; echo "✓ 쓰기 허용: $file"; else echo "✗ $out" | head -3; fi
}
stop() { node "$H/stop-gate.js" <<<'{}' 2>&1 | head -6; echo "(stop-gate exit ${PIPESTATUS[0]})"; }

git init -q && git config user.email demo@example.com && git config user.name demo
cat > harness.json <<'JSON'
{
  "name": "demo", "stack": "Node.js · node:test", "tdd": true,
  "paths": { "source": ["src/"], "tests": ["test/"] },
  "commands": { "build": "", "lint": "", "test": "node --test" },
  "checks": [], "secrets": [".env*"], "rules": [],
  "rubric": { "pass": 7, "floor": 4, "maxRounds": 3,
    "criteria": [{ "name": "정확성", "weight": 100, "critical": true, "check": "기준대로 동작" }] }
}
JSON
mkdir -p src test .harness && printf 'module.exports = { slug: (s) => s };\n' > src/slug.js
printf '.harness/\n' > .gitignore && git add -A && git commit -qm init

step "0. 하네스 밖에서 소스를 바로 고치려 하면"
write src/slug.js 'module.exports = { slug: (s) => s.toLowerCase() };'

step "1. 계획: planner 가 기계로 확인할 기준을 쓴다"
cat > .harness/spec.json <<'JSON'
{ "title": "제목을 URL 용 slug 로", "size": "full",
  "criteria": [
    { "id": "C1", "text": "소문자로 바꾸고 공백은 - 로", "verify": "node --test --test-name-pattern=C1" },
    { "id": "C2", "text": "영문·숫자·- 외 문자는 지운다", "verify": "node --test --test-name-pattern=C2" } ] }
JSON
node "$H/lib/spec.js" check

step "2. 테스트 단계: 소스는 닫혀 있고 테스트만 열린다"
printf test > .harness/stage
write src/slug.js 'module.exports = { slug: () => "" };'
write test/slug.test.js "const test = require('node:test'); const assert = require('node:assert');
const { slug } = require('../src/slug');
test('C1 소문자·공백', () => assert.strictEqual(slug('Hello World'), 'hello-world'));
test('C2 특수문자 제거', () => assert.strictEqual(slug('A&B, C!'), 'ab-c'));"
node "$H/lib/tdd.js" red | head -3

step "3. 생성 단계: 소스가 열리고 테스트는 잠긴다"
printf generate > .harness/stage
write test/slug.test.js "test('C1', () => {}); // 기대값을 지워 통과시키려는 시도"
write src/slug.js "module.exports = { slug: (s) => s.toLowerCase().replace(/[^a-z0-9\\s-]/g, '').trim().replace(/\\s+/g, '-') };"

step "4. 기준 확인: 말이 아니라 명령으로"
node "$H/lib/spec.js" verify

step "5. 셸로 테스트를 몰래 고치면 종료 게이트가 잡는다"
cp test/slug.test.js /tmp/.slug.bak.$$ && printf "require('node:test')('C1', () => {});\n" > test/slug.test.js
stop
cp /tmp/.slug.bak.$$ test/slug.test.js && rm -f /tmp/.slug.bak.$$

step "6. 원래 테스트로 되돌리면 통과"
stop
rm -rf "$P"
