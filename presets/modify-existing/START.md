# 실행 방법

## 디렉토리 구조

```
(프로젝트 루트)/                   ← 실제 Xcode 프로젝트 루트
├── harness/                       ← 이 preset을 복사한 폴더
│   ├── CLAUDE.md                  ← 오케스트레이터 (Claude Code가 자동으로 읽음)
│   ├── PROJECT_CONTEXT.md         ← 프로젝트 고정 요구사항 (이것만 채운다)
│   ├── START.md                   ← 지금 이 파일
│   ├── agents/
│   │   ├── evaluation_criteria.md ← 공용 평가 기준
│   │   ├── planner.md             ← Planner 지시서
│   │   ├── generator.md           ← Generator 지시서
│   │   ├── evaluator.md           ← Evaluator 지시서
│   │   ├── explorer.md            ← 탐색 지시서 (Haiku)
│   │   └── code-modifier.md       ← 수정 지시서 (Opus)
│   ├── docs/                      ← API 레퍼런스 (단계 0에서 생김)
│   ├── SPEC.md                    ← Planner가 생성 (실행 후 생김)
│   ├── SELF_CHECK.md              ← Generator가 생성 (실행 후 생김)
│   ├── EXPLORE_REPORT.md          ← Explorer가 생성 (Phase B)
│   ├── QA_REPORT.md               ← Evaluator가 생성 (실행 후 생김)
│   └── FEEDBACK_LOG.md            ← 피드백 라운드 기록 (Phase B)
│
└── [AppName]/Sources/             ← $SOURCE_DIR. 기존 코드가 있는 곳
    ├── App/
    ├── Views/
    ├── ViewModels/
    ├── Models/
    ├── Services/
    └── Shared/
```

**중요**: 코드는 `harness/` 안이 아니라 `$SOURCE_DIR`(기존 소스 폴더)에 바로 생성·수정됩니다.

---

## 실행 방법

### 1단계: preset을 복사하고 PROJECT_CONTEXT.md를 채웁니다

```bash
cp -R presets/modify-existing /path/to/YourApp/harness
```

`PROJECT_CONTEXT.md`에서 앱 이름, `SOURCE_DIR`, `BUILD_COMMAND`, 핵심 API, 보존 파일을 채웁니다.

### 2단계: 하네스 폴더에서 Claude Code를 실행합니다

```bash
cd /path/to/YourApp/harness
claude
```

Claude Code가 CLAUDE.md를 자동으로 읽고 오케스트레이터 역할을 합니다.

### 3단계: 요청을 입력합니다

기능을 더할 때 (Phase A):

```
검색 결과에 최근 본 항목 섹션을 추가해줘
```

1. Planner가 기존 구조를 보고 SPEC.md를 만듭니다
2. Generator가 `$SOURCE_DIR`에 파일을 만들거나 고칩니다
3. 빌드 게이트를 통과하면 Evaluator가 QA_REPORT.md를 씁니다
4. 불합격이면 Generator가 피드백을 반영해 다시 고칩니다 (최대 3회)

고칠 것이 있을 때 (Phase B):

```
R1 시작
1. 목록에서 항목을 눌러도 상세 화면이 안 열림
2. 다크모드에서 보조 텍스트가 안 보임
```

항목마다 Haiku가 관련 파일을 찾고, Opus가 고치고, 오케스트레이터가 빌드한 뒤 커밋 1개로 남깁니다.

---

## 요구사항 바꾸기

기능을 추가하거나 구조를 바꾸고 싶으면 **PROJECT_CONTEXT.md**의 `사용자 추가 요구사항` 섹션에 항목을 추가하세요.

---

## Solo 비교 실험을 하고 싶다면

하네스 없이 Solo로 실행한 결과를 비교하고 싶으면:

```bash
# 다른 폴더에서 Claude Code 실행 (CLAUDE.md가 없는 곳)
mkdir solo-test && cd solo-test
claude
```

같은 요청을 넣고 결과를 비교하면 차이가 보입니다.
