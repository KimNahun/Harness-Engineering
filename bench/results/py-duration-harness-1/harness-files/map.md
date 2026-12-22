# map

## 관련 파일
- `app/duration.py` — 구현 대상. `parse(text)`, `format(seconds)` 둘 다 `raise NotImplementedError` 스텁.
- `app/__init__.py`, `tests/__init__.py` — 비어 있음. 테스트 파일 없음.
- `TASK.md` — 요구사항 원문 (parse/format 규칙, 예외 목록, `parse(format(n)) == n`).
- `harness.json` — tdd true, build `python3 -m compileall -q app`, test `python3 -m unittest discover -s tests -t .`.

## 흐름
문자열 → `parse` → 정수 초 → `format` → 짧은 형식 문자열. 이 모듈을 import 하는 곳은 없다.

## 재사용할 것
없음. 표준 라이브러리(`re`, `fractions`, `decimal`)만 사용 가능.

## 테스트
없음. test-writer 가 새 파일을 만들어야 RED 로 인정된다 (`.claude/hooks/lib/tdd.js` `red()`).
