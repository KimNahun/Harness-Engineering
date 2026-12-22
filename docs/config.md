# harness.json

프로젝트마다 바꾸는 파일은 이것 하나입니다. 훅과 에이전트는 모두 이 파일만 보고 스택을 압니다.
검증: `node .claude/hooks/lib/config.js harness.json`

| 칸 | 형식 | 누가 쓰나 | 뜻 |
|---|---|---|---|
| `name` | 문자열 | 에이전트 | 프로젝트 이름 |
| `stack` | 문자열 | 에이전트 | 언어·프레임워크·테스트 도구를 한 줄로. 에이전트가 코드 스타일과 도구를 여기서 고른다 |
| `paths.source` | 경로 배열 | guard-write, stop-gate | Generator 단계에서만 고칠 수 있는 경로. `[]` 면 쓰기 차단을 끈다. `src/**/x/` 같은 glob 가능 |
| `paths.tests` | 경로 배열 | guard-write, tdd | 테스트 경로. source 안에 있어도 이쪽이 이긴다. `tdd` 가 켜져 있으면 생성 단계에서 잠긴다 |
| `tdd` | true/false (생략 = false) | guard-write, stop-gate, /harness | 켜면 실패 테스트 먼저: test-writer → RED 기록 → 구현. 테스트 없는 소스 변경과 RED 이후 테스트 수정을 막는다. `commands.test` 필수 |
| `commands.build` | 셸 명령 | stop-gate, generator, evaluator | 컴파일·타입 검사. 안 쓰면 `""` |
| `commands.lint` | 셸 명령 | 〃 | 형식·정적 분석 |
| `commands.test` | 셸 명령 | 〃 | 테스트 |
| `commands.e2e` | 셸 명령 (생략 가능) | evaluator | 실행 중인 앱을 조작하는 검증 (Playwright, XCUITest, integration_test). 느려서 종료 게이트에서는 돌리지 않는다 |
| `checks[].ext` | 확장자 배열 | check-file | `".swift"` 처럼 점으로 시작 |
| `checks[].run` | 셸 명령 | check-file | 파일을 고칠 때마다 돈다. 파일 경로는 `"$FILE"` 로 받는다 |
| `secrets` | glob 배열 | secrets-check | 커밋에 들어가면 안 되는 파일. 슬래시 없으면 파일 이름, 있으면 경로 |
| `blockCommands` | 정규식 배열 (생략 가능) | danger-check | 기본 목록(강제 푸시·reset --hard·rm -rf / 등)에 더 막을 명령. 예: `"kubectl\\s+delete"` |
| `rules` | 문자열 배열 | planner, generator, evaluator | 이 프로젝트의 약속. 평가에서 나온 규칙 후보가 승인되면 여기에 쌓인다 |
| `rubric.criteria[]` | `{name, weight, check, critical?}` | planner, evaluator | 채점 항목. weight 합은 100 |
| `rubric.pass` | 0~10 | evaluator | 가중 평균 합격선 |
| `rubric.floor` | 0~10 | evaluator | `critical` 항목이 이 점수 이하면 총점과 상관없이 불합격 |
| `rubric.maxRounds` | 정수 | /harness, stop-gate | 생성 ↔ 평가 반복 상한, 게이트 연속 실패 상한 |

## 새 스택에 붙일 때

1. `examples/` 에서 가장 가까운 것을 복사한다.
2. `stack`, `paths`, `commands` 를 프로젝트에서 실제로 쓰는 명령으로 바꾼다. 터미널에서 한 번씩 돌려 보고 넣는다.
3. `checks` 는 파일 하나만 빠르게 검사할 수 있는 명령만 넣는다. 오래 걸리면 비우고 `commands` 에 맡긴다.
4. `rubric` 은 이 프로젝트에서 **틀리면 안 되는 것**을 `critical` 로 둔다. 2개를 넘기지 않는다. 다 치명이면 아무것도 치명이 아니다.
5. 검증 명령을 돌린다.

## 작업 파일 `.harness/` (커밋하지 않음)

| 파일 | 누가 쓰나 | 뜻 |
|---|---|---|
| `stage` | 오케스트레이터 | 지금 단계: `test` / `generate` / 없음. guard-write 가 이것으로 쓰기 범위를 정한다 |
| `spec.md` | planner | 사람이 읽는 명세 (목표·범위 밖·바꿀 파일·위험) |
| `spec.json` | planner | 기계가 읽는 명세: `title`, `size`(quick/full), `criteria[]`(`id`·`text`·`verify`). 생성 단계에서 잠김 |
| `red.json` | `tdd.js red` | 실패 확인 시각·출력·테스트 파일 해시. 이 파일이 있어야 TDD 소스 쓰기가 열린다 |
| `verify.json` | `spec.js verify` | 기준별 통과·실패와 출력 끝부분 |
| `tests.md` · `changes.md` · `eval-<n>.md` | test-writer · generator · evaluator | 단계별 보고 |
| `done` | 오케스트레이터 | 끝난 작업 표시. 없으면 session-start 가 진행 중으로 보고 이어받게 한다 |
