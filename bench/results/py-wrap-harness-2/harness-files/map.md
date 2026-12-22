## 관련 파일
- `app/wrap.py:1` — `def wrap(text, width)` 스텁 (`raise NotImplementedError`). 구현 대상.
- `app/__init__.py` — 빈 파일. 패키지 표식.
- `TASK.md` — 요구사항 원문.
- `harness.json` — tdd: true, build `compileall app`, test `python3 -m unittest discover -s tests -t .`.
- `tests/__init__.py` — 빈 파일. 테스트 파일 없음.

## 흐름
호출자 없음. 진입점은 `app.wrap.wrap(text, width)`. 출력은 list[str] 반환뿐.

## 재사용할 것
없음.

## 테스트
없음. tests/ 에 unittest 파일을 새로 써야 한다.
