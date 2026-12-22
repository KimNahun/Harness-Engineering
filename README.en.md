# Harness Engineering

[![ci](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml/badge.svg)](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml)

[한국어](README.md) | English

A working harness for handing development tasks to Claude Code.

- Planning, test writing, implementation, and grading run as separate agents
- TDD enforced: failing tests first, tests locked during implementation
- Every acceptance criterion carries a verify command, so "done" is decided by command results, not by the agent's claim
- Hooks block mechanical mistakes: build failures, committing secrets, force pushes
- Stack-agnostic: everything project-specific (build/test commands, rules, rubric) lives in one file, `harness.json`
- Agents, hooks, and commands are shared as-is across projects

## Structure

```
harness.json        the only file you edit per project
.claude/
  CLAUDE.md         workflow rules
  settings.json     which hook runs when
  agents/           5 agents (explorer, planner, test-writer, generator, evaluator)
  commands/         /harness, /review, /harness-init
  hooks/            6 hooks
    lib/            config.js (validation), spec.js (criteria verify), tdd.js (RED record)
.claude-plugin/     plugin / marketplace install (points at the same files)
examples/           harness.json for 6 stacks
bench/              harness vs. no harness, graded by hidden tests
scripts/            demo-tdd.sh (hooks in action)
install.sh          copy install
test/               tests for hooks, tools, demo, plugin (CI: Node 20, 22)
docs/               config, design decisions, control taxonomy, demo output, history
```

## How one request flows

```mermaid
flowchart TD
  A["/harness request"] --> B["1. explorer<br/>find relevant code"]
  B --> C["2. planner<br/>spec.md + spec.json<br/>(verify command per criterion, task size)"]
  C -->|quick: copy/config| D
  C -->|full + tdd| T["3. test-writer<br/>failing tests → RED record"]
  T --> D["4. generator<br/>implement (tests locked)"]
  D --> E["5. evaluator<br/>run verify + e2e, then grade"]
  E -->|fail: top 3 fixes| D
  E -->|pass| F["commit"]
```

1. **Explore** (haiku, read-only): map the code the request touches
2. **Plan** (opus): goals, out-of-scope, and acceptance criteria each with a shell command that exits 0 when satisfied; decides `quick` vs `full`
3. **Test** (sonnet, when `tdd: true`): one failing test per criterion; RED is recorded only if the tests actually fail
4. **Implement** (sonnet): source opens only in this stage; spec and tests are locked
5. **Grade** (opus): re-runs build/test/verify/e2e itself, reads whether each verify command really checks its criterion, scores against the rubric. It cannot edit files and never sees the generator's explanation
6. **Decide**: pass → commit; fail → only the top 3 fixes go back to step 4; after `maxRounds` it stops and hands over to a human

## Hooks

| Hook | When | What |
|---|---|---|
| `guard-write` | before a file write | stage-based write scope: source blocked while planning, tests only in the test stage, spec/tests/config locked while implementing |
| `check-file` | after a file write | per-file syntax check (`swiftc -parse`, `dart analyze`, …) |
| `secrets-check` | before `git add` / `git commit` | asks git which files are actually staged and blocks `.env`, keys, certificates |
| `danger-check` | before a shell command | blocks force push, `reset --hard`, `rm -rf /`, `DROP TABLE`, `curl \| sh`, plus per-project patterns |
| `stop-gate` | before the agent finishes | build → lint → test must pass; with TDD also blocks source changes without test changes and tests edited after RED (content hash, so shell edits are caught too) |
| `session-start` | session start / after compaction | re-injects stage, round, and criteria status from `.harness/` files |

Every block message ends with what to do next, so the agent can fix it from the message alone. See [docs/controls.md](docs/controls.md) for what these hooks do and do not stop.

## Benchmark

The same 8 tasks given to the same model twice — plain Claude Code vs. `/harness` — and graded by tests the agent never sees. Method and raw outputs: [bench/](bench/README.md), results: [bench/RESULTS.md](bench/RESULTS.md).

- **Edge cases caught every time**: on the semver task, all 3 runs without the harness accepted invalid ranges like `>=1.2`; with the harness, per-criterion check commands and failing-tests-first caught it in all 3 → runs passing every hidden test 21/24 → **24/24**.
  - A separate replication agrees: across 6 runs each on semver, perfect runs went **0/6 → 6/6** (Fisher's exact p ≈ 0.002). Two new rule-heavy tasks (phone normalization, order totals) were perfect either way ([full results](bench/RESULTS.md)).
- **The evaluator rejects code that passes its tests**: with all 23 criteria green, it reproduced a Decimal 28-digit rounding bug, failed the round, and the generator fixed it with `Fraction` ([real run](docs/example-run.md)).
- **Three harness bugs found and fixed**: headless runs stopped at open questions (two zero-score CSV runs), `__pycache__` recorded as RED tests, no path to add the evaluator's reproduction tests ([CHANGELOG](CHANGELOG.md)).

| Opus main, 8 tasks × 3 runs | no harness | harness |
|---|---|---|
| runs passing every hidden test | 21/24 | **24/24** |
| tests written by the agent (mean) | 14.3 | 18.0 |
| time (mean) | 46 s | 297 s |
| cost (mean, API-equivalent) | $0.24 | $1.26 |

- Limit: 9 of 10 tasks were solved perfectly either way. Looking for tasks that separate the two, four more rule-heavy tasks (phone numbers, order totals, dates, safe sums) were first run without the harness only, and both Opus and Haiku scored 100%. Current models follow clearly specified rules on small modules by themselves; the gap shows only where a general rule applies somewhere less obvious (semver).
- Price: ~6× time and ~5× cost; small edits use `size: quick` to skip the test and review stages.

## Install

**As a plugin**

```bash
claude plugin marketplace add KimNahun/Harness-Engineering
claude plugin install harness-engineering@kimnahun
```

Then in your project: `/harness-engineering:harness-init` (detects the stack and writes `harness.json` from real paths and commands), then `/harness-engineering:harness <request>`.

**By copying**

```bash
git clone https://github.com/KimNahun/Harness-Engineering.git
./Harness-Engineering/install.sh ~/work/my-app flutter
```

## References

- Anthropic, [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- Anthropic, [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- OpenAI, [Harness engineering](https://openai.com/index/harness-engineering/)
- Birgitta Böckeler, [Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
- [obra/superpowers](https://github.com/obra/superpowers), [nizos/tdd-guard](https://github.com/nizos/tdd-guard)

## License

MIT
