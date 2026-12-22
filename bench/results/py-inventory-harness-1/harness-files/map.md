# map

## 관련 파일
- `app/inventory.py:1` — `InsufficientStock(Exception)` 예외 정의 (pass)
- `app/inventory.py:5` — `Inventory` 클래스. `add_stock`, `on_hand`, `available`, `reserve`, `release`, `commit` 모두 `raise NotImplementedError` 스텁
- `app/__init__.py` — 비어 있음
- `tests/__init__.py` — 존재. 테스트 파일 없음
- `TASK.md` — 요구사항 원문
- `harness.json` — tdd: true, source app/, tests tests/, test = `python3 -m unittest discover -s tests -t .`

## 흐름
없음. 모든 메서드가 NotImplementedError. 저장소 없음.

## 재사용할 것
- 이름·시그니처는 TASK.md 와 일치. 그대로 채운다.

## 테스트
- 없음. TDD 이므로 실패 테스트 먼저.
