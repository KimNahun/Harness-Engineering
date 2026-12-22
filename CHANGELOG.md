# Changelog

형식: [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/), 버전: [SemVer](https://semver.org/lang/ko/)

## [Unreleased]

### 바뀜
- 불합격이고 `고칠 것` 에 빠진 테스트가 있으면 테스트 단계로 돌아가 재현 테스트부터 쓰고 RED 를 다시 기록한다
- `__pycache__`·`.pyc` 는 바뀐 파일·RED 테스트 파일에서 뺀다

## [1.1.0] - 2026-12-22

### 추가
- `bench/`: 하네스 있음/없음 비교. 과제 8개(Node 5, Python 3), 에이전트가 볼 수 없는 숨긴 테스트로 채점, 참고 구현으로 채점 테스트 검증(CI)
  - 메인 opus 48회: 숨긴 테스트 만점 하네스 없음 21/24 · 있음 24/24, 평균 46초 · 297초
  - 모든 에이전트를 한 모델로 고정하는 옵션 `BENCH_ONE_MODEL`
  - 결과 `bench/RESULTS.md`, 실행별 원본(Claude 출력·diff·하네스 작업 파일) 보관
- 실제 실행 기록 문서 `docs/example-run.md` (`bench/example.js` 가 실행 결과에서 만듦)
- 영문 README, 플러그인 아이콘

### 바뀜
- 열린 질문은 planner 추천안으로 진행하고 `spec.md` 가정에 남긴다. 멈추고 묻는 것은 되돌리기 어려운 일이나 근거가 없을 때만 (벤치마크에서 사람 없는 실행이 질문만 남기고 끝나는 결함 발견)

## [1.0.0] - 2026-12-22

### 추가
- TDD 모드 (`harness.json` `tdd: true`)
  - `test-writer` 에이전트: 구현 전에 수용 기준마다 실패 테스트 작성
  - `lib/tdd.js red`: 테스트가 실제로 실패할 때만 RED 기록 (테스트 파일 해시 포함)
  - 생성 단계에서 테스트 잠금 (`guard-write`), 셸로 고친 것은 종료 게이트가 해시로 감지 (`stop-gate`)
  - 테스트 변경 없는 소스 변경 차단
- `spec.json`: 수용 기준마다 확인 명령 (`lib/spec.js verify` → `.harness/verify.json`)
- 작업 크기 `quick` / `full`: 작은 수정은 테스트·평가 단계 생략
- `danger-check` 훅: 강제 푸시, `reset --hard`, `rm -rf /`, `DROP TABLE`, `curl | sh` 차단 + `blockCommands`
- `session-start` 훅: 진행 중인 작업의 단계·회차·기준 통과 현황을 새 세션에 다시 넣음
- `commands.e2e`: 평가자가 실행 중인 앱을 조작해 확인 (Playwright, integration_test 등)
- 평가자 보정: 채점 예시 2개, 사람이 뒤집은 판정 기록 `.claude/calibration.md`
- 플러그인·마켓플레이스 설치 (`.claude-plugin/`), `/harness-init`
- `scripts/demo-tdd.sh` 시연과 출력 일치 테스트
- 문서: `docs/controls.md` (장치 분류, 막는 것과 못 막는 것), `docs/demo-tdd.md`

### 바뀜
- `guard-write`: 단계(`test` / `generate`)별 쓰기 범위. 기록 파일(stage·red·verify)은 쓰기 도구로 못 씀, 작업 중에는 `harness.json`·명세 잠금
- `stop-gate`: 새 파일은 이름과 내용을 함께 지문에 넣음, TDD 면 테스트도 지문 범위
- 명령·에이전트가 도구를 `$H` 경로로 부름 (복사 설치와 플러그인 설치에서 같은 명령)
- 예시: TypeScript·Python·Java 에 `tdd`, TypeScript·Flutter 에 `e2e`

## [0.2.0] - 2026-12-22

### 바뀜
- 스택 무관 구조로 다시 만듦: 공통 에이전트·훅 한 벌 + `harness.json` 한 파일
- 훅 입력을 `tool_input.*` 에서 읽고 차단은 exit 2 로 (4월 판은 아무것도 막지 못했음)

### 추가
- 훅 4개 (`guard-write`, `check-file`, `secrets-check`, `stop-gate`)와 실제 호출 방식 테스트, CI
- 스택별 예시 6개, `install.sh`

## [0.1.0] - 2026-04-23

- iOS 전용 Planner → Generator → Evaluator 템플릿 첫 공개

[1.1.0]: https://github.com/KimNahun/Harness-Engineering/releases/tag/v1.1.0
[1.0.0]: https://github.com/KimNahun/Harness-Engineering/releases/tag/v1.0.0
