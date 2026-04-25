# modify-existing — 이미 있는 앱의 코드를 탐색하고 고치는 preset

새 앱을 처음부터 만드는 [new-app-ios](../new-app-ios/)와 달리, 이미 돌아가는 코드베이스에 기능을 더하거나 피드백을 반영할 때 쓰는 틀입니다.
코드를 `output/`에 따로 만들지 않고 기존 소스 폴더(`$SOURCE_DIR`)에 바로 쓰는 대신, 단계마다 커밋해 되돌릴 지점을 남깁니다.

---

## 흐름

```
Phase A (기능 추가)
  Planner (opus) → Generator (sonnet) → 빌드 게이트 → Evaluator (opus) → 합격까지 최대 3회

Phase B (수정 요청, 항목 1개 = 커밋 1개)
  오케스트레이터 분류 → Explorer (haiku) 탐색 → Code Modifier (opus) 수정 → 빌드 → 커밋
```

| 역할 | 모델 | 하는 일 | 못 하는 일 |
|---|---|---|---|
| 오케스트레이터 | Sonnet (현재 세션) | 분류, 위임, 빌드, 커밋 | 직접 Edit/Write/Glob/Grep |
| Explorer | Haiku | 관련 파일·라인 찾기 → EXPLORE_REPORT.md | 코드 수정, Bash |
| Code Modifier | Opus | 지정된 위치만 최소 수정 | 빌드 실행, 관련 없는 파일 수정 |
| Planner / Generator / Evaluator | Opus / Sonnet / Opus | 기능 추가 설계·구현·채점 | Evaluator는 코드 수정 안 함 |

탐색과 수정을 다른 에이전트로 나눈 이유는, 수정 에이전트가 파일을 찾느라 맥락을 쓰지 않고 고칠 위치만 받아서 작업하게 하기 위해서입니다.

---

## 파일

```
modify-existing/
├── CLAUDE.md               # 오케스트레이터. 상단에 다른 세션이 이어받을 진행 현황 표
├── PROJECT_CONTEXT.md      # 프로젝트마다 바꾸는 유일한 파일
├── START.md                # 실행 방법
└── agents/
    ├── explorer.md         # 탐색 (Haiku)
    ├── code-modifier.md    # 수정 (Opus)
    ├── planner.md          # 설계 (Opus)
    ├── generator.md        # 구현 (Sonnet, 피드백 반영 시 Opus)
    ├── evaluator.md        # 채점 (Opus)
    └── evaluation_criteria.md
```

채점 항목은 Swift 6 동시성 30 / MVVM 25 / HIG 20 / API 활용 15 / 기능성 10이고, 7.0 이상 합격, 동시성이나 MVVM이 4점 이하면 불합격입니다. 다른 스택에 쓰려면 `evaluation_criteria.md`와 `generator.md`의 규칙 절을 바꿉니다.

---

## 시작하기

```bash
cp -R presets/modify-existing /path/to/YourApp/harness
# harness/PROJECT_CONTEXT.md 에서 SOURCE_DIR, BUILD_COMMAND, 핵심 API, 보존 파일을 채운다
cd /path/to/YourApp/harness
claude
```

자세한 예시는 `START.md`를 봅니다.
