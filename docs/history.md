# 연혁

| 날짜 | 일 | 배운 것 |
|---|---|---|
| 2026-04-08 | [Better-Alarm](https://github.com/KimNahun/Better-Alarm)에 계획 → 생성 → 평가 3단 구조를 처음 적용 | 계획·생성·평가를 서로 다른 에이전트로 나눈 첫 버전 |
| 2026-04-10 | [ReactionTimeChecker](https://github.com/KimNahun/ReactionTimeChecker)에 같은 구조 재사용 | 프로젝트마다 다른 값(앱 이름·디자인 시스템·추가 기능)을 PROJECT_CONTEXT.md 로 분리 |
| 2026-04-21 | [LyricSync](https://github.com/KimNahun/LyricSync) — 이미 있는 앱을 고치는 형태로 변형 (탐색 haiku · 수정 opus · 조율 sonnet) | 기존 코드에서는 새로 만들기보다 찾기가 먼저 → explorer 역할 |
| 2026-04-23 | 이 레포로 iOS 템플릿 공개, [DearSong](https://github.com/KimNahun/DearSong)에 적용 | |
| 2026-04-25 | 기존 코드 수정형을 두 번째 틀로 추가 | 틀을 복사해 만들었더니 훅이 하나도 따라오지 않음 → 복사 대신 공통 한 벌이 필요 |
| 2026-12-22 | 스택 무관 구조로 다시 만듦: 공통 에이전트·훅 한 벌 + `harness.json` | 4월 훅이 입력 필드(`data.file_path`)와 종료 코드(exit 1)를 잘못 써 실제로는 아무것도 막지 못했다는 것을 발견 → 훅을 실제 호출 방식(stdin JSON)으로 돌리는 테스트와 CI 로 고정 |
| 2026-12-22 | 다른 하네스(Anthropic·OpenAI 글, superpowers, tdd-guard 등)와 비교해 부족한 것 보강: TDD 모드(test-writer, RED 기록, 테스트 잠금), 확인 명령이 붙은 spec.json, 작업 크기 quick/full, 평가자 보정, 위험 명령 차단, 세션 인계, 플러그인 설치 | 규칙을 문장으로만 두면 에이전트는 우회한다(테스트를 고쳐 통과시키기, 다른 명령으로 같은 일 하기) → 도구 차단 + 종료 시점 해시 비교 두 겹으로 막음. 시연 출력은 테스트로 문서와 묶어 지어낸 예시가 되지 않게 함 |

4월 판의 iOS 전용 에이전트·규칙·훅은 [초기 커밋](https://github.com/KimNahun/Harness-Engineering/tree/47e622f)에 그대로 남아 있고, 지금은 `examples/swift-ios.json` 한 파일로 옮겨졌습니다.
