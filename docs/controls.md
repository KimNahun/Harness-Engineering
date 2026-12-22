# 장치 분류

Böckeler 의 [Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html) 분류로 이 하네스의 장치를 나눴다.

- **유도(guide)**: 에이전트가 움직이기 전에 방향을 잡는다
- **감지(sensor)**: 움직인 뒤 결과를 보고 되돌려 준다
- **계산형**: 명령·코드로 판정. 빠르고 매번 같다
- **추론형**: 모델이 판정. 느리고 비싸고 흔들린다

| | 계산형 | 추론형 |
|---|---|---|
| **유도** | `harness.json` (경로·명령·규칙), `guard-write` 단계별 쓰기 범위, `danger-check`, `session-start` 맥락 주입 | `.claude/CLAUDE.md`, planner 의 명세, 에이전트 지침, 채점 예시 |
| **감지** | `check-file` (파일마다 문법), `secrets-check`, `stop-gate` (build·lint·test·TDD), `spec.js verify`, `tdd.js red` | evaluator 채점, `/review` |

## 배치 원칙

- **싸고 빠른 것을 앞에.** 파일을 쓸 때마다 `check-file` (몇 초) → 응답을 끝낼 때 `stop-gate` (빌드·테스트) → 마지막에 evaluator (모델 호출). 문법 오류를 evaluator 가 찾게 하지 않는다.
- **기계로 잡을 수 있으면 규칙 문장으로 두지 않는다.** "비밀 파일을 커밋하지 마라"는 문장 대신 `secrets-check`. 문장은 잊혀도 훅은 매번 돈다.
- **추론형 감지는 계산형 결과 위에서.** evaluator 는 `verify` 결과와 테스트 출력을 먼저 보고, 그 명령이 기준을 정말 확인하는지를 판단한다.
- **막을 때 고치는 방법을 같이 준다.** 모든 훅 메시지는 무엇이 막혔는지 + 다음에 할 일 (누가, 무엇을)로 끝난다. 에이전트가 메시지만 보고 고칠 수 있게.

## 반복되면 하네스를 고친다

같은 실수가 두 번 나오면 변경이 아니라 하네스를 고친다.

| 실수 | 고치는 곳 |
|---|---|
| 프로젝트 규칙 위반 | evaluator `규칙 후보` → 승인 → `harness.json` `rules` |
| 기계로 잡을 수 있는 실수 | `checks` · `secrets` · `blockCommands` · `commands` |
| 평가자 판정이 사람과 다름 | `.claude/calibration.md` → 계속되면 evaluator 채점 예시 추가 |

## 막는 것과 못 막는 것

이 훅들은 **작업 흐름을 지키는 장치**다. 실수로 단계를 건너뛰거나, 막혔을 때 쉬운 길(테스트 고치기, 설정 끄기, 위험 명령)로 가는 것을 막는다. 작정하고 뚫으려는 프로세스를 막는 보안 경계는 아니다.

| 막는 것 | 못 막는 것 (알고 둔 한계) |
|---|---|
| 쓰기 도구로 단계 밖 소스·잠긴 테스트·기록 파일·작업 중 설정 수정 | 셸 명령으로 파일을 직접 쓰기 (테스트 내용 변경은 `stop-gate` 해시 비교가 잡음) |
| 흔한 철자의 위험 명령 (조각별 검사, `git -C`, `-uf`, `+refspec`, `curl \| sudo sh`, `bash -c "$(curl…)"`) | 변수·별칭·스크립트 파일 안에 숨긴 명령 → `permissions.deny` 와 같이 쓴다 |
| 테스트 명령이 아예 안 돈 것(exit 126·127, 시간 초과)을 RED 로 치기 | 테스트 러너가 엉뚱한 이유로 exit 1 을 내는 경우 → evaluator 가 RED 출력을 읽어 본다 |
| 한글 경로, 하위 폴더 설치 | 대소문자를 구분하지 않는 파일 시스템(macOS 기본)에서 대소문자만 바꾼 경로 |

한계를 넘는 우회가 실제로 나오면 그때 감지 장치를 더한다 (위 "반복되면 하네스를 고친다").
