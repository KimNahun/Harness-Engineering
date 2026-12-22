## 관련 파일
- `app/wrap.py:1` — `wrap(text, width)` 스텁 (`raise NotImplementedError`). 수정 대상.
- `app/__init__.py` — 비어 있음.
- `TASK.md` — 요구사항 원문.
- `harness.json` — `tdd: true`, test 명령 `python3 -m unittest discover -s tests -t .`, build `python3 -m compileall -q app`.

## 흐름
호출 진입점 없음. 구현 후: `wrap(text, width)` → `\n` 분리 → 문단별 공백 분할·정규화 → 글자 폭(`unicodedata.east_asian_width`) → 줄 채우기·긴 단어 분할 → `list[str]`.

## 재사용할 것
- 프로젝트 내 유틸 없음. 표준 라이브러리 `unicodedata.east_asian_width`.

## 테스트
- 기존 테스트 없음. `tests/__init__.py` 비어 있음. 새 테스트는 `tests/` 에 unittest 로.

## 못 찾은 것
- 호출하는 쪽 코드 없음.
