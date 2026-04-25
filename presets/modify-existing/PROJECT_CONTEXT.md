# 프로젝트 컨텍스트

Planner, Generator, Evaluator, Explorer, Code Modifier가 **반드시 먼저 읽어야 하는** 프로젝트 고정 요구사항.
이 파일에 적힌 내용은 사용자 프롬프트보다 우선한다. 이 preset에서 프로젝트마다 바꾸는 파일은 이것 하나다.

---

## 대상 프로젝트

- **앱 이름**: [YourApp]
- **번들 ID**: com.example.[YourApp]
- **최소 타겟 iOS**: 17.0
- **Swift 버전**: Swift 6 (엄격 동시성 필수)
- **UI 프레임워크**: SwiftUI

---

## 경로 / 명령어 (하네스가 쓰는 변수)

```bash
# 기존 소스 폴더. 코드는 여기에 바로 생성·수정한다 (output/ 없음)
SOURCE_DIR="YourApp/Sources"

# 빌드 (오케스트레이터가 단계 2.5와 Phase B에서 실행)
BUILD_COMMAND="xcodebuild -project YourApp/YourApp.xcodeproj \
  -scheme YourApp \
  -destination 'platform=iOS Simulator,name=iPhone 16 Pro' \
  build 2>&1 | grep -E 'error:|BUILD (SUCCEEDED|FAILED)'"
```

---

## 핵심 컨셉

**[이 앱이 누구에게 무엇을 해 주는지 한 문장]**

### 사용자 플로우

```
1. [첫 화면]
2. [주요 동작]
3. [결과 화면]
```

---

## 현재 코드 구조

> 이미 있는 코드의 지도. Explorer와 Planner가 탐색을 이 표에서 시작한다.

| 폴더 / 파일 | 역할 |
|---|---|
| `App/` | 진입점, 의존성 주입 |
| `Views/` | 화면 |
| `ViewModels/` | 화면 상태 |
| `Services/` | 외부 API, 저장소 |
| `Models/` | 데이터 모델 |

---

## 사용 프레임워크 및 API

> 핵심 API마다 한 절. Planner의 API 활용 계획과 Evaluator의 API 체크리스트가 이 목록을 따른다.

### 1. [API 이름]

- **용도**: [무엇에 쓰는지]
- **인증·권한**: [필요한 권한, Info.plist 키]
- **주요 타입 / 엔드포인트**: [타입명 또는 URL 패턴]
- **실패 시**: [폴백 경로 또는 사용자 안내]

---

## 디자인 시스템

커스텀 디자인 시스템이 없으면 SwiftUI 기본 시스템을 쓴다.

- **색상**: `.primary`, `.secondary`, `.accentColor`, `Color(.systemBackground)` 등 semantic color
- **폰트**: Dynamic Type 지원 (`.headline`, `.caption` 등)
- **다크모드**: 자동 대응

---

## 아키텍처 요구사항

### 고정 요구사항

- MVVM: View → ViewModel → Service 단방향 의존
- 모든 ViewModel: `@MainActor` + `@Observable`
- 모든 Service: `actor`
- 모든 Model: `struct` + `Sendable`

### 사용자 추가 요구사항

<!--
#### 1. [기능 이름]
- 설명: ...
- 관련 파일: ...
- 제약: ...
-->

---

## 보존 파일 (수정 금지)

<!--
- `YourApp/Sources/Shared/Logger.swift` -- 기존 로거 유지
- `YourAppWidget/` -- 위젯 타깃 전체
-->

---

## 참고 문서

> 단계 0(API 문서 수집)의 스킵 조건. 여기 적힌 파일이 docs/에 모두 있으면 수집을 건너뛴다.

<!--
- `docs/[api]_notes.md` -- [API 이름] 요청/응답 정리
-->

---

## 이 파일 수정 방법

기능을 추가하거나 구조를 바꾸고 싶으면:
1. `## 사용자 추가 요구사항` 섹션에 항목을 추가한다
2. 하네스 폴더에서 `claude`를 실행한다
3. 한 줄 요청을 입력한다
