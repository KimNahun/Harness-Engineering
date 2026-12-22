# 지도: 줄 바꿈 wrap (한글 섞인 줄 바꿈)

## 관련 파일
- `TASK.md` — 요구사항 원문.
- `app/wrap.py` — 구현 대상. `def wrap(text, width)` 가 `raise NotImplementedError` 스텁.
- `app/__init__.py`, `tests/__init__.py` — 빈 패키지 표식.
- `harness.json` — test: `python3 -m unittest discover -s tests -t .`, build: `python3 -m compileall -q app`, tdd: true.

## 흐름
입력 검증(width: int, bool 아님, >=2; text "" → []) → `\n` 문단 분할 → 공백(스페이스·탭) 단어 분리 → 폭 계산(east_asian_width W/F=2) → 줄 채우기, 긴 단어 글자 단위 분할 → list[str].

## 재사용할 것
- 기존 구현 없음. `unicodedata.east_asian_width` 사용.

## 테스트
- 테스트 파일 없음. 새 `tests/test_*.py` 로 만들어야 `tdd.js red` 가 기록한다.

## 현재 상태
- main, 작업 트리 깨끗함. wrap.py 스텁, tests/ 비어 있음.
