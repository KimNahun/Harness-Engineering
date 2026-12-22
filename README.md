# Harness Engineering

[![ci](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml/badge.svg)](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml)

한국어 | [English](README.en.md)

**Claude Code가 "다 됐다"고 말하기 전에, 테스트와 확인 명령과 별도 채점으로 증명하게 만드는 작업 틀**

- **역할 분리**: 계획, 테스트 작성, 구현, 채점을 서로 다른 에이전트가 맡음
- **TDD 강제**: 실패하는 테스트가 먼저, 구현 중에는 테스트 잠금
- **명령으로 판정**: 완료 기준마다 확인 명령을 붙여 결과로 합격 여부 결정
- **실수 차단**: 빌드 실패, 비밀 파일 커밋, 강제 푸시를 훅이 막음
- **언어 무관**: 프로젝트마다 다른 것(명령, 규칙, 채점 기준)은 `harness.json` 한 파일에만

## 한눈에

```mermaid
flowchart LR
  A["/harness 요청"] --> B["explorer<br/>코드 찾기"]
  B --> C["planner<br/>기준 + 확인 명령"]
  C -->|full| T["test-writer<br/>실패 테스트 (RED)"]
  C -->|quick| D
  T --> D["generator<br/>구현 (테스트 잠김)"]
  D --> E["evaluator<br/>다시 실행하고 채점"]
  E -->|불합격| D
  E -->|합격| F["커밋"]
```

| 단계 | 에이전트 (모델) | 하는 일 | 못 하는 일 |
|---|---|---|---|
| 탐색 | explorer (haiku) | 관련 코드 위치 정리 | 파일 수정 |
| 계획 | planner (opus) | `spec.md`·`spec.json`: 만들 것, 기준마다 확인 명령, 작업 크기 quick / full | 소스 수정 |
| 테스트 | test-writer (sonnet) | 기준마다 실패하는 테스트, 실제로 실패해야 RED 기록 | 소스 수정 |
| 구현 | generator (sonnet) | 명세대로 코드 수정 | 명세·테스트 수정 |
| 채점 | evaluator (opus) | 빌드·테스트·확인 명령·e2e 직접 실행 후 점수 | 파일 수정, 구현 쪽 설명 읽기 |

- 불합격이면 고칠 점 3개만 구현 쪽에 넘기고 반복, 상한(기본 3회)을 넘으면 사람에게 넘김
- 빠진 테스트가 지적되면 테스트 단계로 돌아가 재현 테스트부터 씀
- 문구·설정 같은 작은 수정은 `quick`: 테스트·채점 단계 생략

## 효과

같은 과제를 하네스 없이 / 하네스로 Claude Code(opus)에 맡기고, 에이전트가 볼 수 없는 숨긴 테스트로 채점 ([방법](bench/README.md) · [전체 결과](bench/RESULTS.md))

- **경계 사례를 매번 잡음**: 버전 범위(semver) 과제에서 `>=1.2` 같은 잘못된 범위를 하네스 없이는 6회 모두 통과시킴, 하네스는 6회 모두 잡음 (만점 **0/6 → 6/6**, 피셔 정확검정 p ≈ 0.002)
- **테스트를 통과한 코드의 버그도 잡음**: 수용 기준 23개가 모두 통과한 상태에서 평가 에이전트가 Decimal 28자리 반올림을 재현해 불합격 → 고친 뒤 합격 ([실제 실행 기록](docs/example-run.md))

| 과제 8개 × 3회 | 하네스 없음 | 하네스 있음 |
|---|---|---|
| 숨긴 테스트 만점 실행 | 21/24 | **24/24** |
| 에이전트가 쓴 테스트 수 (평균) | 14.3 | 18.0 |
| 시간 (평균) | 46초 | 297초 |
| 비용 (평균, API 환산) | $0.24 | $1.26 |

- 명세가 분명한 작은 과제는 하네스 없이도 대부분 만점. 차이는 규칙이 덜 눈에 띄는 경계 사례에서 남
- 시간 약 6배, 비용 약 5배 → 작은 수정은 `quick` 으로

## 빠른 시작

**플러그인 (권장)**

```bash
claude plugin marketplace add KimNahun/Harness-Engineering
claude plugin install harness-engineering@kimnahun
```

1. 프로젝트 폴더에서 `claude` 실행 → `/harness-engineering:harness-init`
   - `package.json`, `pubspec.yaml` 같은 루트 파일로 스택을 판단해 `harness.json` 생성
2. `/harness-engineering:harness 장바구니 수량을 0으로 바꾸면 항목을 지운다`
3. 채점만 필요하면 `/harness-engineering:review`

- 상시 비용 약 189 토큰 (에이전트 본문은 호출할 때만 읽음)

**복사**

```bash
git clone https://github.com/KimNahun/Harness-Engineering.git
./Harness-Engineering/install.sh ~/work/my-app flutter   # swift-ios, typescript-react, java-spring, python-fastapi, writing
```

- 설치 후 `harness.json` 의 명령을 프로젝트에 맞게 수정, 명령은 접두어 없이 `/harness`, `/review`

## 훅

지시문에만 적힌 규칙은 놓칠 수 있음 → 기계적으로 확인할 수 있는 것은 훅이 막음 (Node 표준 라이브러리만, 설치할 패키지 없음)

| 훅 | 실행 시점 | 하는 일 |
|---|---|---|
| `guard-write` | 파일 쓰기 직전 | 단계별 쓰기 범위: 계획 중 소스 차단, 테스트 단계엔 테스트만, 구현 단계엔 명세·테스트 잠금 |
| `check-file` | 파일 쓴 직후 | 그 파일만 문법 검사 (`swiftc -parse`, `dart analyze` 등) |
| `secrets-check` | `git add`, `git commit` 직전 | `.env`, 인증서 파일이 섞이면 차단 |
| `danger-check` | 셸 명령 직전 | 강제 푸시, `reset --hard`, `rm -rf /`, `DROP TABLE`, `curl \| sh` 차단 |
| `stop-gate` | 응답 끝내기 직전 | 빌드·린트·테스트 실패면 종료 차단. TDD면 테스트 없는 소스 변경, RED 이후 테스트 수정도 차단 |
| `session-start` | 세션 시작·대화 요약 직후 | 진행 중인 작업의 단계, 평가 회차, 기준 통과 현황을 다시 알려 줌 |

## TDD 모드

- `harness.json` 에 `"tdd": true` 한 줄
- 테스트를 두 겹으로 잠금
  - 파일 쓰기 도구로 수정 → `guard-write` 가 차단
  - 셸(`sed` 등)로 수정 → `stop-gate` 가 내용 해시 비교로 차단
- [scripts/demo-tdd.sh](scripts/demo-tdd.sh) 실제 출력 일부 (전체: [docs/demo-tdd.md](docs/demo-tdd.md))

```
### 3. 생성 단계: 소스가 열리고 테스트는 잠긴다
✗ BLOCKED: test/slug.test.js
TDD: RED 때 쓴 테스트는 구현 단계에서 고칠 수 없습니다. 테스트가 아니라 구현을 고치세요.
✓ 쓰기 허용: src/slug.js

### 4. 기준 확인: 말이 아니라 명령으로
✓ C1 소문자로 바꾸고 공백은 - 로
✓ C2 영문·숫자·- 외 문자는 지운다

### 5. 셸로 테스트를 몰래 고치면 종료 게이트가 잡는다
게이트 실패 (tdd, 1/3): 끝내기 전에 고치세요.
RED 이후 테스트가 바뀌었습니다: test/slug.test.js
```

## 채점

- `harness.json` 의 `rubric`: 항목별 0~10점, 가중치 합계 100으로 가중 평균
- 필수 항목(`critical`)이 하한 이하면 평균과 무관하게 불합격 (예: Swift 예시는 동시성 4점 이하면 불합격)
- 채점 예시 2개(테스트 통과인데 불합격 / 흠이 있어도 합격)로 점수 폭을 맞춤
- 사람이 판정을 뒤집으면 `.claude/calibration.md` 에 기록 → 다음 평가가 먼저 읽음

## 설정: harness.json

프로젝트마다 고치는 유일한 파일. 항목별 뜻은 [docs/config.md](docs/config.md), 다른 언어는 [examples/](examples/)

<details>
<summary>Flutter 예시</summary>

```json
{
  "name": "my_app",
  "stack": "Flutter 3, Dart 3",
  "paths": { "source": ["lib/"], "tests": ["test/"] },
  "commands": { "build": "flutter analyze", "lint": "", "test": "flutter test" },
  "checks": [{ "ext": [".dart"], "run": "dart analyze \"$FILE\"" }],
  "secrets": [".env*", "google-services.json", "key.properties", "*.jks"],
  "rules": ["위젯 build() 안에서 비동기 호출을 하지 않는다"],
  "rubric": {
    "pass": 7.0,
    "floor": 4,
    "maxRounds": 3,
    "criteria": [
      { "name": "요구 기능 충족", "weight": 40, "critical": true, "check": "spec의 확인 항목이 모두 동작하는가" },
      { "name": "상태 흐름", "weight": 30, "critical": true, "check": "상태가 한 방향으로 흐르는가" },
      { "name": "테스트", "weight": 30, "check": "확인 항목마다 테스트가 있는가" }
    ]
  }
}
```

</details>

## 설계 원칙

- **기계로 확인할 수 있는 건 훅으로**: 지시문은 놓칠 수 있음, 훅은 놓치지 않음
- **우회 경로까지 막기**: 도구 차단 + 종료 시점 해시 비교, 차단 메시지에 "우회하지 말고 사람에게"
- **설정 오류는 바로 드러내기**: 훅이 꺼진 줄 모르고 쓰는 상황이 가장 위험
- **반복에는 상한**: 채점·빌드 재시도 모두 횟수 제한, 합격선을 낮춰 통과시키지 않음
- **실수는 규칙으로 쌓기**: evaluator가 재발할 실수를 규칙 후보로 제안 → 승인하면 `rules` 에 추가
- **작은 일엔 가볍게**: quick / full 판단으로 비용 조절

더 보기: [설계 이유](docs/design.md) · [장치 분류 (유도·감지 × 계산형·추론형)](docs/controls.md) · [연혁](docs/history.md)

## 구조

<details>
<summary>폴더</summary>

```
harness.json        프로젝트마다 고치는 유일한 파일
.claude/
  CLAUDE.md         전체 진행 규칙
  settings.json     어떤 훅을 언제 실행할지 연결
  agents/           에이전트 5개
  commands/         /harness, /review, /harness-init
  hooks/            훅 6개
    lib/            config.js (설정 검증), spec.js (기준 확인), tdd.js (RED 기록)
.claude-plugin/     플러그인·마켓플레이스 설치용
examples/           스택별 harness.json 예시 6개
bench/              하네스 있음/없음 비교, 숨긴 테스트로 채점
scripts/            demo-tdd.sh (훅 동작 시연)
install.sh          복사 설치
test/               훅·도구·시연·플러그인 테스트 (CI: Node 20, 22)
docs/               설정, 설계 이유, 장치 분류, 시연 출력, 실행 기록, 연혁
```

</details>

## 사용한 프로젝트

- [Better-Alarm](https://github.com/KimNahun/Better-Alarm): 계획, 구현, 채점 분리 구조 첫 적용 (iOS)
- [ReactionTimeChecker](https://github.com/KimNahun/ReactionTimeChecker): 같은 구조 재사용 (iOS)
- [LyricSync](https://github.com/KimNahun/LyricSync): 기존 앱 수정 작업에 적용, explorer 역할의 출발점
- [DearSong](https://github.com/KimNahun/DearSong): iOS 틀 적용
- 이 레포: 자기 자신의 [harness.json](harness.json)으로 관리

## 참고한 자료

- Anthropic, [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps): planner·generator·evaluator 분리, 평가자 보정
- Anthropic, [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents): 기능 목록 JSON, 파일 기반 진행 인계
- OpenAI, [Harness engineering](https://openai.com/index/harness-engineering/): 짧은 지침 + 기계적 강제, 고치는 방법을 담은 오류 메시지
- Birgitta Böckeler, [Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html): 유도·감지, 계산형·추론형 분류
- [obra/superpowers](https://github.com/obra/superpowers), [nizos/tdd-guard](https://github.com/nizos/tdd-guard): TDD 강제 방식

## 개발

```bash
node --test                                        # 테스트 (시연 출력과 문서 일치 확인 포함)
node .claude/hooks/lib/config.js examples/*.json   # 설정 검증
./scripts/demo-tdd.sh                              # TDD 흐름 시연
claude plugin validate .                           # 플러그인 매니페스트 검증
```

## License

MIT. 참고한 오픈소스: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
