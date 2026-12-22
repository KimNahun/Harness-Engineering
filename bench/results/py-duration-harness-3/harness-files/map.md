# map

## 관련 파일
- `app/duration.py:1` — `parse(text)`, `format(seconds)` 모두 `raise NotImplementedError` 스텁. 구현 대상은 이 파일 하나.
- `app/__init__.py`, `tests/__init__.py` — 빈 파일 (패키지 표시).
- `TASK.md` — 요구사항 원문.
- `harness.json` — tdd: true, test: `python3 -m unittest discover -s tests -t .`, build: `python3 -m compileall -q app`.

## 흐름
호출자 없음. 모듈 단독 함수 두 개.

## 재사용할 것
없음.

## 테스트
없음. `tests/` 에 test_*.py 없음.
