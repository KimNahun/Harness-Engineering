# 벤치마크: 하네스 있음 vs 없음

같은 과제를 같은 모델에게 두 번 맡긴다. 한 번은 Claude Code 그대로, 한 번은 이 하네스를 깔고 `/harness` 로.
결과는 **에이전트가 볼 수 없는 숨긴 테스트**로 채점한다. 에이전트 자신의 보고나 모델 채점은 점수에 쓰지 않는다.

결과: [RESULTS.md](RESULTS.md)

## 과제

`tasks/<과제>/`

| 파일 | 뜻 |
|---|---|
| `TASK.md` | 에이전트에게 주는 요구사항 (두 조건 같음) |
| `starter/` | 시작 코드: 빈 함수와 테스트 명령만 |
| `hidden/` | 숨긴 채점 테스트. 실행이 끝난 뒤에만 쓴다 |
| `reference/` | 참고 구현. 숨긴 테스트가 TASK.md 대로 맞는지 확인하는 용도 (`node bench/check-tasks.js`) |

과제는 설치 없이 도는 Node(`node:test`)·Python(`unittest`) 각각의 표준 라이브러리만 쓴다. 규칙과 예외가 많은 작은 모듈 위주로 골랐다: 금액 나누기, 영업시간 합치기, CSV, 버전 범위, cron, 기간 문자열, 재고 예약, 한글 줄 바꿈.

## 한 번의 실행 (`run.sh`)

1. 임시 폴더에 `starter/` 와 `TASK.md` 를 복사하고 git 첫 커밋
2. 하네스 조건이면 `install.sh` 로 하네스를 깔고 언어별 `harness-node.json`·`harness-python.json` 을 둔다 (`tdd: true`)
3. 실행
   - 없음: `claude -p "TASK.md 의 요구사항을 구현하세요."`
   - 있음: `claude -p "/harness TASK.md 의 요구사항을 구현"`
   - 공통: `--model opus`, 사용자 전역 설정·플러그인·MCP 제외 (`--setting-sources project,local --strict-mcp-config`), 권한 확인 생략, 시간 제한 45분
4. 숨긴 테스트를 결과 코드에 돌려 통과 수를 센다. 에이전트가 쓴 테스트도 따로 돌린다
5. `results/<과제>-<조건>-<회차>/` 에 Claude 출력(비용·턴), 숨긴 테스트 출력, 최종 diff, 하네스 작업 파일을 남긴다

## 두 가지 설정

| 결과 폴더 | 모델 | 보는 것 |
|---|---|---|
| `results/` | 메인 opus, 하네스 하위 에이전트는 정의대로 | 실제로 쓰는 그대로의 차이 |
| `results-<모델>/` | 메인·하위 에이전트 전부 한 모델 (`BENCH_ONE_MODEL=<모델 id>`) | 모델 차이를 뺀 하네스 구조만의 차이 |

지금 [RESULTS.md](RESULTS.md) 에는 메인 opus 결과 두 묶음이 있다: `results/` (기본 과제 8개), `results-edge/` (경계 사례가 많은 과제 3개 재실험).

`BENCH_ONE_MODEL` 은 `CLAUDE_CODE_SUBAGENT_MODEL` 과 opus·sonnet·haiku 별칭을 모두 그 모델로 돌린다. 각 실행의 `claude.json` `modelUsage` 에 그 모델 하나만 있는지로 확인할 수 있다.

## 공정성을 위해

- 두 조건의 메인 모델·과제 문장·시작 코드가 같다. 하네스 쪽 하위 에이전트는 정의대로(planner·evaluator opus, generator·test-writer sonnet, explorer haiku)
- 숨긴 테스트는 TASK.md 에 적힌 규칙만 확인한다. 참고 구현이 숨긴 테스트를 모두 통과하는지 먼저 확인했다
- 비용은 Claude Code 가 보고한 API 환산 금액이다. 하네스는 더 비싸고 느리다. 그 차이도 그대로 표에 둔다

## 다시 돌리기

```bash
bench/run-all.sh 3 3                                   # 메인 opus, 회차 3, 동시 3
BENCH_ONE_MODEL=claude-haiku-5-5 bench/run-all.sh 3 3  # 전부 haiku
BENCH_OUT=results-edge BENCH_TASKS="kr-phone cart-total semver-range" bench/run-all.sh 3 12  # 경계 사례 과제만
node bench/sanitize.js   # 공개 전: 결과 파일의 PC 경로 → <repo>·~·<tmp>, 세션 id 삭제
node bench/report.js     # RESULTS.md, chart-<설정>.svg
node bench/example.js    # 평가를 가장 많이 돈 실행을 docs/example-run.md 로
```
