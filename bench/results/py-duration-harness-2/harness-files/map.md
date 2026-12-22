## 관련 파일
- app/duration.py:1 — `parse(text)` 스텁. `raise NotImplementedError`
- app/duration.py:5 — `format(seconds)` 스텁. `raise NotImplementedError`
- app/__init__.py — 빈 파일
- tests/__init__.py — 빈 파일 (테스트 모듈 없음)
- TASK.md:3-16 — 요구사항 원문
- harness.json — tdd: true, test `python3 -m unittest discover -s tests -t .`, build `python3 -m compileall -q app`

## 흐름
호출자 없음. 구현 후: tests/test_duration.py(신규) → app.duration.parse / format

## 재사용할 것
- 기존 구현 없음. 두 함수 시그니처 본문만 채우면 된다. `format` 은 내장을 가리는 이름이지만 TASK.md 가 요구.

## 테스트
- 없음. tests/test_duration.py 신규 필요.
