---
description: 이 프로젝트에 맞는 harness.json 을 만든다 (스택을 보고 예시를 고른 뒤 경로·명령을 실제 값으로 맞춘다)
argument-hint: [예시 이름 — 비우면 자동 판단]
---

`harness.json` 이 이미 있으면 덮어쓰지 않고 멈춘다.

1. 예시 폴더 = 세션 시작 때 알려 준 경로 (못 받았으면 하네스 저장소의 `examples/`). `$ARGUMENTS` 가 있으면 그 예시를 쓴다.
2. 없으면 프로젝트 루트의 파일로 스택을 판단한다:
   `pubspec.yaml` → flutter · `Package.swift`/`*.xcodeproj` → swift-ios · `package.json` → typescript-react ·
   `build.gradle*`/`pom.xml` → java-spring · `pyproject.toml`/`requirements.txt` → python-fastapi · 코드가 없으면 writing.
   둘 이상이면 사용자에게 묻는다.
3. 예시를 `harness.json` 으로 복사한 뒤 **실제 프로젝트에 맞게 고친다**:
   - `paths.source`·`paths.tests`: 실제 폴더 (없는 경로를 남기지 않는다)
   - `commands`: `package.json` scripts, Makefile, CI 설정에서 실제로 쓰는 명령. 돌려 보고 되는 것만
   - `secrets`: 저장소에 있는 비밀 파일 형태 추가
   - `rules`: 비워 두거나 README·기여 가이드에 적힌 규칙만. 지어내지 않는다
4. `.gitignore` 에 `.harness/` 를 더한다.
5. `node <도구 경로>/config.js` 로 검증하고, 바꾼 값과 그 근거(어느 파일에서 봤는지)를 보고한다.
