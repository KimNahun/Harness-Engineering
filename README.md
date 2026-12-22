# Harness Engineering

[![ci](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml/badge.svg)](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml)

Claude Code에 개발을 맡길 때 쓰는 작업 틀입니다.

계획하는 에이전트, 만드는 에이전트, 채점하는 에이전트를 따로 두고, 빌드 실패나 비밀 파일 커밋 같은 실수는 훅으로 막습니다.
언어에 묶이지 않게 만들었습니다. 프로젝트마다 다른 부분(빌드 명령, 테스트 명령, 코딩 규칙, 채점 기준)은 `harness.json` 한 파일에 모았고, 나머지는 어느 프로젝트에서나 그대로 씁니다.

## 왜 만들었나

2026년 4월, iOS 앱을 만들 때 쓰려고 처음 만들었습니다.
이후 기존 앱을 고치는 작업에도 쓰려고 틀을 복사했는데, 복사본에는 훅이 하나도 따라가지 않았습니다.

따져 보니 프로젝트마다 정말로 다른 건 명령어, 규칙, 채점 기준 정도였습니다.
그래서 이 셋을 설정 파일로 빼고, 에이전트와 훅은 한 벌만 두는 구조로 다시 만들었습니다.

## 구조

```
harness.json        프로젝트마다 고치는 유일한 파일
.claude/
  CLAUDE.md         전체 진행 규칙
  settings.json     어떤 훅을 언제 실행할지 연결
  agents/           에이전트 4개 (explorer, planner, generator, evaluator)
  commands/         /harness, /review 명령
  hooks/            자동으로 실행되는 검사 스크립트 4개
examples/           스택별 harness.json 예시 6개
install.sh          다른 프로젝트에 설치
test/               훅 테스트
docs/               설정 설명, 설계 이유, 연혁
```

크게 세 부분입니다.

1. **공통 부분** `.claude/`
   어느 프로젝트에 붙여도 내용이 같습니다. 에이전트와 훅은 특정 언어를 모르고, 필요한 정보는 모두 `harness.json`에서 읽습니다.
2. **설정** `harness.json`
   이 프로젝트가 어떤 언어인지, 빌드와 테스트는 어떻게 하는지, 무엇을 기준으로 채점하는지 적습니다.
3. **예시** `examples/`
   Swift, Flutter, TypeScript, Java, Python, 글쓰기용 설정이 있습니다. 가장 비슷한 걸 골라 고쳐 쓰면 됩니다.

### 요청 하나가 처리되는 순서

```mermaid
flowchart TD
  A["/harness 요청"] --> B["1. explorer<br/>관련 코드 찾기"]
  B --> C["2. planner<br/>spec.md 작성"]
  C --> D["3. generator<br/>구현"]
  D --> E["4. evaluator<br/>빌드, 테스트 후 채점"]
  E -->|불합격: 고칠 점 3개| D
  E -->|합격| F["커밋"]
```

예를 들어 `/harness 장바구니 수량을 0으로 바꾸면 항목을 지운다`를 입력하면 이렇게 진행됩니다.

1. **탐색.** explorer가 장바구니 관련 코드가 어디 있는지 찾아 정리합니다. 읽기만 하는 가벼운 일이라 haiku 모델을 씁니다.
2. **계획.** planner가 무엇을 만들고 무엇은 만들지 않을지, 다 됐는지 어떻게 확인할지를 `.harness/spec.md`에 적습니다.
3. **구현.** generator가 spec대로 코드를 고칩니다. 소스 폴더는 이 단계에서만 쓸 수 있습니다.
4. **채점.** evaluator가 빌드와 테스트를 직접 돌린 뒤 `harness.json`의 기준표로 점수를 매깁니다. evaluator는 파일을 고칠 수 없고, generator가 남긴 설명도 읽지 않습니다. 만든 쪽의 설명을 읽으면 점수가 후해지기 때문입니다.
5. **판정.** 합격이면 커밋합니다. 불합격이면 고칠 점 3개만 generator에게 돌려보내 다시 구현합니다. 정해 둔 횟수(기본 3회)를 넘기면 멈추고 사람에게 넘깁니다.

판단이 필요한 계획과 채점에는 opus, 구현에는 sonnet, 탐색에는 haiku를 씁니다.

### 훅이 끼어드는 지점

규칙을 지시문에만 적어 두면 에이전트가 잊을 때가 있습니다. 그래서 기계적으로 확인할 수 있는 건 훅이 막습니다.

| 훅 | 실행 시점 | 하는 일 |
|---|---|---|
| `guard-write` | 파일을 쓰기 직전 | 구현 단계가 아닌데 소스 폴더를 고치려 하면 막습니다 |
| `check-file` | 파일을 쓴 직후 | 그 파일만 문법 검사합니다 (Swift면 `swiftc -parse`, Dart면 `dart analyze`) |
| `secrets-check` | `git add`, `git commit` 직전 | `.env`나 인증서 파일이 섞여 있으면 막습니다 |
| `stop-gate` | 응답을 끝내기 직전 | 빌드, 린트, 테스트를 돌려서 실패하면 끝내지 못하게 합니다 |

어떤 검사 명령을 쓸지는 전부 `harness.json`에 있습니다. 훅 코드는 Node 표준 라이브러리만 써서 따로 설치할 패키지가 없습니다.

### 채점 방식

`harness.json`의 `rubric`에 채점 항목을 적습니다. 항목마다 0~10점을 매기고 가중치(합계 100)로 평균을 냅니다.

평균이 합격선을 넘어도, 꼭 지켜야 하는 항목(`critical`)이 하한 점수 이하면 불합격입니다.
예를 들어 Swift 예시에서는 동시성 처리가 4점 이하면 다른 점수가 아무리 높아도 통과하지 못합니다.

## 설치

```bash
git clone https://github.com/KimNahun/Harness-Engineering.git
./Harness-Engineering/install.sh ~/work/my-app flutter
```

두 번째 값은 예시 이름입니다. `swift-ios`, `flutter`, `typescript-react`, `java-spring`, `python-fastapi`, `writing` 중에서 고릅니다.

설치가 끝나면 `harness.json`의 명령어를 프로젝트에 맞게 고치고, 프로젝트 폴더에서 `claude`를 실행해 `/harness <요청>`으로 시작합니다.
이미 바뀐 코드를 채점만 받고 싶으면 `/review`를 씁니다.

## harness.json

Flutter 프로젝트라면 대략 이렇습니다.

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

각 항목의 뜻은 [docs/config.md](docs/config.md)에 정리했습니다. 다른 언어 예시는 [examples/](examples/)에 있습니다.

## 만들면서 신경 쓴 점

- **4월 판 훅은 사실 아무것도 막지 못했습니다.** 입력값을 엉뚱한 필드에서 읽고 있었고, 막을 때 쓴 종료 코드 1은 Claude Code에서 "막지 않는 오류"였습니다. 다시 만들면서 고쳤고, 훅을 Claude Code가 실제로 호출하는 방식 그대로 실행하는 테스트를 붙여 같은 실수가 다시 나오지 않게 했습니다.
- **설정이 잘못되면 조용히 넘어가지 않습니다.** 훅이 꺼진 줄 모르고 쓰는 게 가장 위험해서, 설정 오류는 바로 보여 줍니다. 다만 종료 직전 검사는 설정이 깨졌다고 끝없이 막지 않고 알리기만 합니다.
- **같은 실패를 끝없이 반복하지 않습니다.** 채점 반복과 빌드 재시도 모두 횟수 제한이 있고, 넘으면 사람에게 넘깁니다. 합격선을 낮춰서 통과시키지는 않습니다.
- **반복되는 실수는 규칙으로 남깁니다.** evaluator가 "다음에도 나올 것 같은 실수"를 규칙 후보로 내고, 승인하면 `harness.json`의 `rules`에 쌓입니다.

판단마다의 자세한 이유는 [docs/design.md](docs/design.md), 4월부터의 변화는 [docs/history.md](docs/history.md)에 있습니다.

## 사용한 프로젝트

- [Better-Alarm](https://github.com/KimNahun/Better-Alarm): 계획, 구현, 채점을 나눈 구조를 처음 적용한 iOS 앱
- [ReactionTimeChecker](https://github.com/KimNahun/ReactionTimeChecker): 같은 구조를 다시 쓴 iOS 앱
- [LyricSync](https://github.com/KimNahun/LyricSync): 기존 앱을 고치는 작업에 적용. explorer 역할이 여기서 나왔습니다
- [DearSong](https://github.com/KimNahun/DearSong): iOS 틀 적용
- 이 레포: 훅을 고칠 때 이 레포의 [harness.json](harness.json)으로 자기 자신을 관리합니다

## 개발

```bash
node --test                                        # 테스트
node .claude/hooks/lib/config.js examples/*.json   # 설정 검증
```

## License

MIT. 참고한 오픈소스는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 적었습니다.
