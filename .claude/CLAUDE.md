# 하네스 규칙

이 프로젝트는 Harness Engineering 작업 틀을 쓴다. 스택과 기준은 전부 루트의 `harness.json` 한 파일에 있다.

## 언제나

- 작업 전에 `harness.json` 을 읽는다. `stack`·`rules` 는 이 프로젝트의 약속이다.
- `paths.source` 안의 파일을 바꾸는 일은 `/harness <요청>` 으로 한다. 직접 고치려 하면 훅 `guard-write` 가 막는다.
- 바뀐 코드를 판정만 받고 싶으면 `/review`.
- 응답을 끝낼 때 `commands` 의 build·lint·test 가 돈다 (훅 `stop-gate`). 실패하면 끝내지 말고 고친다.
- `tdd: true` 면 실패 테스트가 먼저다. 테스트 없이 소스만 바꾸거나, RED 이후 테스트를 고치면 훅이 막는다.
- 되돌리기 어려운 명령(강제 푸시, reset --hard, rm -rf 로 폴더 통째 등)은 훅 `danger-check` 가 막는다. 막히면 우회하지 말고 사용자에게 알린다.

## 역할을 섞지 않는다

| 역할 | 모델 | 할 수 있는 것 | 하지 않는 것 |
|---|---|---|---|
| explorer | haiku | 찾고 읽기 | 고치기, 의견 |
| planner | opus | `.harness/spec.md`·`spec.json` 쓰기 | 코드 쓰기 |
| test-writer | sonnet | 실패 테스트 쓰기 (TDD) | 소스 쓰기 |
| generator | sonnet | 소스 쓰기, 명령 실행 | 명세 밖 수정 |
| evaluator | opus | 읽기, 명령 실행, 채점 | 파일 수정, 합격선 조정 |

오케스트레이터(이 대화)는 단계를 이어 줄 뿐 직접 만들거나 채점하지 않는다.
만든 쪽이 채점하면 자기 결과에 관대해진다.

## 실패에서 배우기

- 평가가 `규칙 후보` 를 내면 사용자 승인 뒤 `harness.json` `rules` 에 한 줄로 더한다.
- 사람이 평가 판정을 뒤집으면 `.claude/calibration.md` 에 남긴다. 평가자가 다음에 먼저 읽는다.
- 기계적으로 잡을 수 있는 실수(문법, 비밀 파일, 빌드 실패)는 규칙 문장이 아니라 `checks`·`secrets`·`commands` 설정으로 막는다.
