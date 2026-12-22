# Harness Engineering

[![ci](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml/badge.svg)](https://github.com/KimNahun/Harness-Engineering/actions/workflows/ci.yml)

한국어 | [English](README.en.md)

Claude Code에 개발을 맡길 때 쓰는 작업 틀

- 계획, 테스트 작성, 구현, 채점을 서로 다른 에이전트로 분리
- TDD 강제: 실패하는 테스트가 먼저, 구현 중에는 테스트 잠금
- 완료 기준마다 확인 명령을 붙여 "다 됐다"를 명령 결과로 판정
- 빌드 실패, 비밀 파일 커밋, 강제 푸시 같은 실수는 훅으로 차단
- 언어 무관: 프로젝트마다 다른 부분(빌드 명령, 테스트 명령, 코딩 규칙, 채점 기준)은 `harness.json` 한 파일에 모음
- 나머지(에이전트, 훅, 명령)는 어느 프로젝트에서나 그대로 사용

## 왜 만들었나

- 2026년 4월, iOS 앱 개발용으로 처음 제작
- 기존 앱 수정 작업에 쓰려고 틀을 복사했더니 복사본에 훅이 하나도 따라가지 않음
- 프로젝트마다 실제로 다른 것은 명령어, 규칙, 채점 기준뿐이라는 결론
- 이 셋만 설정 파일로 빼고, 에이전트와 훅은 한 벌만 두는 구조로 재설계

## 효과 측정

같은 과제를 하네스 없이 / 하네스로 맡기고, 에이전트가 볼 수 없는 숨긴 테스트로 채점 ([방법](bench/README.md) · [전체 결과](bench/RESULTS.md))

- **경계 사례를 매번 잡음**: 버전 범위(semver) 과제에서 하네스 없이는 3회 모두 `>=1.2` 같은 잘못된 범위를 통과시킴. 하네스는 기준마다 확인 명령을 만들고 실패 테스트부터 써서 3회 모두 잡음 → 숨긴 테스트 만점 실행 21/24 → **24/24**
  - 따로 한 번 더 돌린 재현 실험에서도 같음: semver 6회씩 합쳐 하네스 없음 만점 **0/6**, 있음 **6/6** (피셔 정확검정 p ≈ 0.002). 경계 사례가 많은 새 과제 2개(전화번호 정규화, 주문 금액)는 둘 다 만점 ([전체 결과](bench/RESULTS.md))
- **평가 에이전트가 테스트 통과 코드의 버그를 잡음**: 수용 기준 23/23 통과 상태에서 Decimal 28자리 반올림을 재현해 불합격 → 생성 에이전트가 Fraction 으로 고친 뒤 합격 ([실제 실행 기록](docs/example-run.md))
- **하네스 자체의 결함 3개를 찾아 고침**: 사람 없는 실행에서 열린 질문에 멈춤(CSV 과제 0점 2회), `__pycache__` 가 RED 테스트로 기록됨, 평가가 찾은 재현 테스트를 남길 경로 없음 ([CHANGELOG](CHANGELOG.md), [design.md](docs/design.md))

| 메인 opus, 과제 8개 × 3회 | 하네스 없음 | 하네스 있음 |
|---|---|---|
| 숨긴 테스트 만점 실행 | 21/24 | **24/24** |
| 에이전트가 쓴 테스트 수 (평균) | 14.3 | 18.0 |
| 시간 (평균) | 46초 | 297초 |
| 비용 (평균, API 환산) | $0.24 | $1.26 |

- 한계: 과제 10개 중 9개는 둘 다 만점. 차이를 낼 과제를 찾으려고 규칙이 많은 과제 4개(전화번호, 주문 금액, 날짜, 금액 합계)를 더 만들어 하네스 없는 쪽만 먼저 돌렸지만 Opus·Haiku 모두 만점. 명세가 분명한 작은 모듈은 최신 모델이 혼자서도 지킴. 차이는 일반 규칙이 덜 눈에 띄는 곳에 걸리는 경계 사례(semver)에서만 남
- 대가: 약 6배 느리고 5배 비쌈. 작은 수정은 `size: quick` 으로 테스트·평가 단계를 건너뜀

## 구조

```
harness.json        프로젝트마다 고치는 유일한 파일
.claude/
  CLAUDE.md         전체 진행 규칙
  settings.json     어떤 훅을 언제 실행할지 연결
  agents/           에이전트 5개 (explorer, planner, test-writer, generator, evaluator)
  commands/         /harness, /review, /harness-init
  hooks/            자동 실행되는 훅 6개
    lib/            config.js (설정 검증), spec.js (기준 확인), tdd.js (RED 기록)
.claude-plugin/     플러그인·마켓플레이스 설치용 (같은 파일을 가리킴)
examples/           스택별 harness.json 예시 6개
bench/              하네스 있음/없음 비교, 숨긴 테스트로 채점
scripts/            demo-tdd.sh (훅 동작 시연)
install.sh          복사 설치
test/               훅·도구·시연·플러그인 테스트 (CI: Node 20, 22)
docs/               설정, 설계 이유, 장치 분류, 시연 출력, 연혁
```

| 구분 | 위치 | 역할 |
|---|---|---|
| 공통 | `.claude/` | 어느 프로젝트에 붙여도 동일. 특정 언어를 모르고 필요한 정보는 전부 `harness.json`에서 읽음 |
| 설정 | `harness.json` | 언어, 빌드·테스트 방법, 채점 기준을 프로젝트별로 기록 |
| 예시 | `examples/` | Swift, Flutter, TypeScript, Java, Python, 글쓰기. 가장 비슷한 것을 골라 수정 |

### 요청 하나가 처리되는 순서

```mermaid
flowchart TD
  A["/harness 요청"] --> B["1. explorer<br/>관련 코드 찾기"]
  B --> C["2. planner<br/>spec.md + spec.json<br/>(기준마다 확인 명령, 작업 크기)"]
  C -->|quick: 문구·설정| D
  C -->|full + tdd| T["3. test-writer<br/>실패 테스트 → RED 기록"]
  T --> D["4. generator<br/>구현 (테스트 잠김)"]
  D --> E["5. evaluator<br/>확인 명령·e2e 실행 후 채점"]
  E -->|불합격: 고칠 점 3개| D
  E -->|합격| F["커밋"]
```

예: `/harness 장바구니 수량을 0으로 바꾸면 항목을 지운다`

1. **탐색** (explorer, haiku)
   - 장바구니 관련 코드 위치 정리
   - 읽기 전용
2. **계획** (planner, opus)
   - 만들 것, 만들지 않을 것을 `.harness/spec.md`에 기록
   - 완료 기준마다 확인 명령을 `spec.json`에 기록 (예: `C1 수량 0이면 삭제` → `npm test -- -t C1`)
   - 작업 크기 판단: 문구·설정 수정이면 `quick` → 테스트·채점 단계 생략
3. **테스트** (test-writer, sonnet, `tdd: true`일 때)
   - 기준마다 실패하는 테스트 작성, 소스 폴더는 닫힘
   - 테스트가 실제로 실패해야만 RED 기록 (이미 통과하는 테스트는 거부)
4. **구현** (generator, sonnet)
   - spec대로 코드 수정, 소스 폴더는 이 단계에서만 열림
   - 명세와 테스트는 잠김: 테스트를 고쳐 통과시키는 길을 막음
5. **채점** (evaluator, opus)
   - 빌드, 테스트, 기준별 확인 명령, e2e를 직접 다시 실행
   - 확인 명령이 기준을 정말 확인하는지도 읽어서 판단
   - 파일 수정 불가, generator의 설명도 읽지 않음 (만든 쪽 설명을 읽으면 점수가 후해짐)
6. **판정**
   - 합격: 커밋
   - 불합격: 고칠 점 3개만 generator에 전달 후 4단계부터 반복
   - 반복 상한(기본 3회) 초과: 중단 후 사람에게 넘김

### 훅이 끼어드는 지점

- 지시문에만 적힌 규칙은 에이전트가 놓칠 수 있음 → 기계적으로 확인 가능한 것은 훅이 차단
- 검사 명령은 전부 `harness.json`에서 지정
- Node 표준 라이브러리만 사용, 설치할 패키지 없음

| 훅 | 실행 시점 | 하는 일 |
|---|---|---|
| `guard-write` | 파일 쓰기 직전 | 단계별 쓰기 범위: 계획 중엔 소스 차단, 테스트 단계엔 테스트만, 구현 단계엔 명세·테스트 잠금 |
| `check-file` | 파일 쓴 직후 | 그 파일만 문법 검사 (Swift `swiftc -parse`, Dart `dart analyze` 등) |
| `secrets-check` | `git add`, `git commit` 직전 | `.env`, 인증서 파일이 섞이면 차단 |
| `danger-check` | 셸 명령 직전 | 강제 푸시, `reset --hard`, `rm -rf /`, `DROP TABLE`, `curl \| sh` 차단 + 프로젝트별 추가 |
| `stop-gate` | 응답 끝내기 직전 | 빌드, 린트, 테스트 실패 시 종료 차단. TDD면 테스트 없는 소스 변경, RED 이후 테스트 수정도 차단 |
| `session-start` | 세션 시작·대화 요약 직후 | 진행 중인 작업의 단계, 평가 회차, 기준 통과 현황을 다시 알려 줌 |

### TDD 모드

- `harness.json`에 `"tdd": true` 한 줄
- 테스트를 쓰는 에이전트와 구현하는 에이전트를 분리 → 테스트가 구현에 맞춰지지 않음
- 테스트를 두 겹으로 잠금
  - 파일 쓰기 도구로 수정: `guard-write`가 차단
  - 셸(`sed` 등)로 몰래 수정: `stop-gate`가 내용 해시 비교로 차단
- 아래는 [scripts/demo-tdd.sh](scripts/demo-tdd.sh) 실제 출력 일부 (전체: [docs/demo-tdd.md](docs/demo-tdd.md))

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

### 채점 방식

- `harness.json`의 `rubric`에 항목 기록
- 항목별 0~10점, 가중치 합계 100으로 가중 평균
- 필수 항목(`critical`)이 하한 점수 이하면 평균과 무관하게 불합격
- 예: Swift 예시는 동시성 처리 4점 이하면 다른 점수와 상관없이 불합격
- 평가자 보정: 채점 예시 2개(테스트 통과인데 불합격 / 흠이 있어도 합격)로 점수 폭을 맞춤
- 사람이 판정을 뒤집으면 `.claude/calibration.md`에 기록 → 다음 평가가 먼저 읽음

## 설치

**플러그인으로 (권장)**

```bash
claude plugin marketplace add KimNahun/Harness-Engineering
claude plugin install harness-engineering@kimnahun
```

- 프로젝트 폴더에서 `claude` 실행 → `/harness-engineering:harness-init`
  - 루트 파일(`pubspec.yaml`, `package.json` 등)로 스택을 판단해 `harness.json` 생성
  - 경로·명령은 실제 프로젝트 값으로 맞추고, 근거 파일을 보고
- 이후 `/harness-engineering:harness <요청>`, 채점만 필요하면 `/harness-engineering:review`
- 상시 비용 약 189 토큰 (`claude plugin details` 기준, 에이전트 본문은 호출할 때만 읽음)

**복사로**

```bash
git clone https://github.com/KimNahun/Harness-Engineering.git
./Harness-Engineering/install.sh ~/work/my-app flutter
```

- 두 번째 값: 예시 이름 (`swift-ios`, `flutter`, `typescript-react`, `java-spring`, `python-fastapi`, `writing`)
- 설치 후 `harness.json`의 명령어를 프로젝트에 맞게 수정
- 명령 이름에 접두어 없음: `/harness <요청>`, `/review`

## harness.json 예시 (Flutter)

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

- 항목별 뜻: [docs/config.md](docs/config.md)
- 다른 언어 예시: [examples/](examples/)

## 만들면서 신경 쓴 점

- **4월 판 훅은 실제로 아무것도 막지 못했음**
  - 입력값을 잘못된 필드(`data.file_path`)에서 읽음 → 실제 값은 `tool_input.file_path`
  - 차단용 종료 코드 1은 Claude Code에서 "막지 않는 오류" → 2로 수정
  - Claude Code의 실제 호출 방식(stdin JSON) 그대로 훅을 돌리는 테스트로 재발 방지
- **설정 오류를 조용히 넘기지 않음**
  - 훅이 꺼진 줄 모르고 쓰는 상황이 가장 위험 → 오류 즉시 표시
  - 단, 종료 직전 검사는 무한 차단을 막으려고 알림만
- **같은 실패 무한 반복 방지**
  - 채점 반복, 빌드 재시도 모두 횟수 제한 → 초과 시 사람에게 넘김
  - 합격선을 낮춰 통과시키지 않음
- **반복되는 실수는 규칙으로 축적**
  - evaluator가 재발할 실수를 규칙 후보로 제안
  - 승인 시 `harness.json`의 `rules`에 추가
- **우회 경로까지 막기**
  - 테스트 잠금을 도구 차단만으로 두면 셸로 고치는 길이 남음 → 종료 시점 해시 비교 추가
  - 위험 명령이 막히면 다른 명령으로 같은 일을 하려 함 → 차단 메시지에 "우회하지 말고 사람에게" 명시
- **작은 일엔 가볍게**
  - 문구 수정에 테스트·채점까지 돌리면 비용만 늘어남 → 계획 단계에서 quick / full 판단

- 설계 이유: [docs/design.md](docs/design.md)
- 장치 분류 (유도·감지 × 계산형·추론형): [docs/controls.md](docs/controls.md)
- 4월부터의 변화: [docs/history.md](docs/history.md)

## 참고한 자료

- Anthropic, [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps): planner·generator·evaluator 분리, 평가자 보정, 실행 중인 앱 검증
- Anthropic, [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents): 기능 목록 JSON, 파일 기반 진행 인계
- OpenAI, [Harness engineering](https://openai.com/index/harness-engineering/): 짧은 지침 + 기계적 강제, 고치는 방법을 담은 오류 메시지
- Birgitta Böckeler, [Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html): 유도·감지, 계산형·추론형 분류
- [obra/superpowers](https://github.com/obra/superpowers), [nizos/tdd-guard](https://github.com/nizos/tdd-guard): TDD 강제 방식

## 사용한 프로젝트

- [Better-Alarm](https://github.com/KimNahun/Better-Alarm): 계획, 구현, 채점 분리 구조 첫 적용 (iOS)
- [ReactionTimeChecker](https://github.com/KimNahun/ReactionTimeChecker): 같은 구조 재사용 (iOS)
- [LyricSync](https://github.com/KimNahun/LyricSync): 기존 앱 수정 작업에 적용, explorer 역할의 출발점
- [DearSong](https://github.com/KimNahun/DearSong): iOS 틀 적용
- 이 레포: 훅 수정 때 이 레포의 [harness.json](harness.json)으로 자기 자신을 관리

## 개발

```bash
node --test                                        # 테스트 (시연 출력과 문서 일치 확인 포함)
node .claude/hooks/lib/config.js examples/*.json   # 설정 검증
./scripts/demo-tdd.sh                              # TDD 흐름 시연
claude plugin validate .                           # 플러그인 매니페스트 검증
```

## License

MIT. 참고한 오픈소스: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
