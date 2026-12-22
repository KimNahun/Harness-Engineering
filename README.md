# Harness Engineering

[![ci](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml/badge.svg)](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml)

**어느 스택이든 `harness.json` 한 파일만 고치면 붙는 Claude Code 작업 틀.**

Swift든 Flutter든 TypeScript·Java·Python이든, 글쓰기든 흐름은 같습니다.
요청을 명세로 바꾸고 → 만들고 → **만든 쪽이 아닌 에이전트가** 채점해서 → 합격선을 넘을 때까지 고칩니다.
스택마다 다른 것(빌드·테스트 명령, 파일 검사, 비밀 파일, 규칙, 채점 기준)은 전부 설정 파일에 있고,
에이전트 4개와 훅 4개는 공통입니다.

```mermaid
flowchart LR
  R[요청] --> E[explorer<br/>haiku · 읽기만]
  E --> P[planner<br/>opus · spec.md]
  P --> G[generator<br/>sonnet · 소스 쓰기]
  G --> V[evaluator<br/>opus · 채점만]
  V -- 불합격: 고칠 것 3개 --> G
  V -- 합격 --> C[커밋 1개]
  V -. 규칙 후보 .-> H[(harness.json rules)]
```

## 시작

```bash
git clone https://github.com/KimNahun/Harness-Engineering.git
./Harness-Engineering/install.sh ~/work/my-app flutter   # 예시: swift-ios · flutter · typescript-react · java-spring · python-fastapi · writing
cd ~/work/my-app && claude
> /harness 장바구니에서 수량을 0으로 바꾸면 항목을 지운다
```

`install.sh` 는 `.claude/` 를 복사하고, 고른 예시로 `harness.json` 을 만들고, 설정을 검증합니다. 그다음 `harness.json` 의 명령을 프로젝트에 맞게 고치면 끝입니다.

## harness.json (예: Flutter)

```json
{
  "name": "my_app",
  "stack": "Flutter 3 · Dart 3",
  "paths": { "source": ["lib/"], "tests": ["test/"] },
  "commands": { "build": "flutter analyze", "lint": "", "test": "flutter test" },
  "checks": [{ "ext": [".dart"], "run": "dart analyze \"$FILE\"" }],
  "secrets": [".env*", "google-services.json", "key.properties", "*.jks"],
  "rules": ["위젯 build() 안에서 비동기 호출이나 상태 변경을 하지 않는다"],
  "rubric": {
    "pass": 7.0, "floor": 4, "maxRounds": 3,
    "criteria": [
      { "name": "요구 기능 충족", "weight": 30, "critical": true, "check": "수용 기준이 동작하는가" },
      { "name": "상태 흐름", "weight": 25, "critical": true, "check": "한 방향, 불필요한 rebuild 없음" },
      { "name": "위젯 구조", "weight": 20, "check": "작게 나뉘고 재사용 가능한가" },
      { "name": "테스트", "weight": 15, "check": "수용 기준별 테스트" },
      { "name": "가독성", "weight": 10, "check": "기존 코드와 같은 방식인가" }
    ]
  }
}
```

칸마다 뜻은 [docs/config.md](docs/config.md).

## 무엇이 강제되나

말로 된 규칙은 잊히므로, 기계로 잡을 수 있는 것은 훅이 막습니다. 훅은 Node 표준 라이브러리만 씁니다.

| 훅 | 시점 | 하는 일 |
|---|---|---|
| `guard-write` | 파일 쓰기 전 | `paths.source` 는 Generator 단계에서만 쓸 수 있다. 오케스트레이터가 계획·평가를 건너뛰고 직접 고치는 것을 막는다 |
| `check-file` | 파일 쓴 뒤 | 확장자에 맞는 `checks` 명령(swiftc -parse, dart analyze, eslint, ruff…)을 돌려 오류를 그 자리에서 돌려준다 |
| `secrets-check` | `git add`·`commit` 전 | git 에게 실제로 올라갈 파일을 물어 `secrets` 패턴과 맞으면 막는다 (`git add .` 도) |
| `stop-gate` | 응답 끝내기 전 | build → lint → test. 실패하면 끝내지 못하게 막고, `maxRounds` 번 연속 실패하면 사람에게 넘긴다 |

## 에이전트

| 에이전트 | 모델 | 도구 | 하지 않는 것 |
|---|---|---|---|
| [explorer](.claude/agents/explorer.md) | haiku | Read·Grep·Glob | 고치기, 의견 |
| [planner](.claude/agents/planner.md) | opus | + Write (`.harness/` 만) | 코드 쓰기, 범위 넓히기 |
| [generator](.claude/agents/generator.md) | sonnet | + Edit·Bash | 명세 밖 수정, 피드백 밖 "개선" |
| [evaluator](.claude/agents/evaluator.md) | opus | Read·Grep·Glob·Bash | 파일 수정, 만든 쪽 설명 읽기, 합격선 조정 |

채점: 항목별 0~10점 × 가중치. 가중 평균이 `pass` 를 넘어도 `critical` 항목이 `floor` 이하면 불합격.
불합격이면 고칠 것 3개만 Generator에게 돌려보내고, `maxRounds` 에 닿으면 멈춥니다.

왜 이렇게 나눴는지는 [docs/design.md](docs/design.md).

## 예시 설정

| 파일 | 스택 | 치명 항목 |
|---|---|---|
| [swift-ios](examples/swift-ios.json) | Swift 6 · SwiftUI · MVVM | 요구 기능, 동시성 |
| [flutter](examples/flutter.json) | Flutter · Dart | 요구 기능, 상태 흐름 |
| [typescript-react](examples/typescript-react.json) | TypeScript · React · Vitest | 요구 기능, 타입 안전 |
| [java-spring](examples/java-spring.json) | Java 21 · Spring Boot · JPA | 요구 기능, 데이터 정합성 |
| [python-fastapi](examples/python-fastapi.json) | Python · FastAPI · pytest | 요구 기능, 입력 검증·오류 처리 |
| [writing](examples/writing.json) | Markdown 글 (코드 아님) | 구성, 근거 |

## 쓴 곳

| 프로젝트 | 형태 |
|---|---|
| [Better-Alarm](https://github.com/KimNahun/Better-Alarm) | 계획 → 생성 → 평가 첫 적용 (iOS) |
| [ReactionTimeChecker](https://github.com/KimNahun/ReactionTimeChecker) | 같은 구조 재사용 (iOS) |
| [LyricSync](https://github.com/KimNahun/LyricSync) | 기존 앱 수정형, explorer 역할의 시작 |
| [DearSong](https://github.com/KimNahun/DearSong) | iOS 틀 적용 |
| 이 레포 | [harness.json](harness.json) 으로 자기 자신의 훅 개발에 사용 |

4월 iOS 전용 틀에서 지금 구조가 된 과정은 [docs/history.md](docs/history.md).

## 구조

```
harness.json                  이 레포 자신의 설정 (예시이기도 함)
install.sh                    프로젝트에 붙이기
.claude/
  CLAUDE.md                   오케스트레이터 규칙
  settings.json               훅 연결
  agents/                     explorer · planner · generator · evaluator
  commands/                   /harness · /review
  hooks/                      guard-write · check-file · secrets-check · stop-gate
    lib/                      config(읽기·검증) · glob
examples/                     스택별 harness.json
docs/                         config · design · history
test/                         훅을 Claude Code 호출 방식 그대로 돌리는 테스트
```

## 개발

```bash
node --test                                        # 테스트
node .claude/hooks/lib/config.js examples/*.json   # 설정 검증
```

## License

MIT. 참고한 오픈소스는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
