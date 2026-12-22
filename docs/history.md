# 연혁

| 날짜 | 일 | 배운 것 |
|---|---|---|
| 2026-04-08 | [Better-Alarm](https://github.com/KimNahun/Better-Alarm)에 계획 → 생성 → 평가 3단 구조를 처음 적용 | 만든 에이전트가 스스로 평가하면 거의 다 합격을 준다 → 평가자 분리 |
| 2026-04-10 | [ReactionTimeChecker](https://github.com/KimNahun/ReactionTimeChecker)에 같은 구조 재사용 | 프로젝트마다 바뀌는 것은 앱 이름·디자인 시스템·추가 기능 정도 → 설정 파일로 분리 |
| 2026-04-21 | [LyricSync](https://github.com/KimNahun/LyricSync) — 이미 있는 앱을 고치는 형태로 변형 (탐색 haiku · 수정 opus · 조율 sonnet) | 기존 코드에서는 새로 만들기보다 찾기가 먼저 → explorer 역할 |
| 2026-04-23 | 이 레포로 iOS 템플릿 공개, [DearSong](https://github.com/KimNahun/DearSong)에 적용 | |
| 2026-04-25 | 기존 코드 수정형을 두 번째 틀로 추가 | 틀을 복사해 만들자 고친 내용이 한쪽에만 들어가 둘이 갈라짐 |
| 2026-12-22 | 스택 무관 구조로 다시 만듦: 공통 에이전트·훅 한 벌 + `harness.json` | 4월 훅이 입력 필드(`data.file_path`)와 종료 코드(exit 1)를 잘못 써 실제로는 아무것도 막지 못했다는 것을 발견 → 훅을 실제 호출 방식으로 돌리는 테스트 59개와 CI 로 고정 |

4월 판의 iOS 전용 에이전트·규칙·훅은 [초기 커밋](https://github.com/KimNahun/Harness-Engineering/tree/47e622f)에 그대로 남아 있고, 지금은 `examples/swift-ios.json` 한 파일로 옮겨졌습니다.
