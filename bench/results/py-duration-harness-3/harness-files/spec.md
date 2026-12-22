# app/duration.py 에 기간 문자열 parse / format 구현

## 목표
`app/duration.py` 의 스텁 두 개를 구현한다 (표준 라이브러리만).
- `parse(text) -> int`: 짧은 형식(`1h30m`)과 ISO 8601 `PT` 형식(`PT1H30M`)을 초(int)로.
- `format(seconds) -> str`: 정수 초를 0 인 단위를 뺀 가장 짧은 짧은 형식으로.
- `parse(format(n)) == n` 이 항상 성립.
- TDD: `tests/test_duration.py` (unittest) 를 먼저 쓰고 실패를 본 뒤 구현.

## 범위 밖
- 일(d)·주(w) 단위, ISO 의 `P..D` 날짜부
- `PT` 형식 안의 공백 허용
- parse/format 외 공개 함수, 다른 모듈 변경, 외부 패키지

## 바꿀 파일
- `app/duration.py` — 스텁 `parse`, `format` 구현 (기존 파일, 유일한 소스 변경)
- `tests/test_duration.py` — 새로. 아래 수용 기준 C1–C21 을 각각 하나 이상의 테스트 메서드로 (test-writer 담당)

## 수용 기준
확인 명령은 전부 `.harness/spec.json` 의 `verify` 에 있다 (`node $H/spec.js verify`). 프로젝트 루트에서 실행.

parse — 정상
1. C1 짧은 형식 h→m→s, 각 최대 한 번, 반환형 int: `1h30m`=5400, `90s`=90, `2h`=7200, `1h5s`=3605, `45m`=2700, `1h30m15s`=5415, `1m5s`=65
2. C2 단위 사이 공백 허용: `1h 30m`, `1h 30m 15s`, `1h  5s`
3. C3 대소문자 무관: `1H30M`, `90S`, `1h30M`
4. C4 ISO PT 형식(대소문자 무관): `PT1H30M`, `pt45s`, `PT2H`, `PT1H5S`, `Pt1h30m`, `PT1H30M15S`
5. C5 소수, 부동소수 오차 없음: `1.5h`=5400, `0.1h`=360, `1.1h`=3960, `2.5m`=150, `PT1.5H`=5400, `0.01m0.4s`=1
6. C7 앞뒤 공백 무시: `"  1h30m  "`, `"\t90s\n"`, `" PT1H "`
7. C8 0: `0s`, `PT0S`, `0h0m0s` → 0

parse — ValueError (TASK 의 예외 목록 하나당 기준 하나)
8. C6 정수 초가 아님: `0.5s`, `PT0.5S`, `0.1s`, `1.5m0.5s`, `0.001h`
9. C9 빈 문자열: `""`, `"   "`, `"\t\n"`
10. C10 숫자 없는 단위: `h`, `s`, `1hm`, `PTH`, `m30s`, `.h`
11. C11 모르는 단위: `1d`, `10x`, `1w`, `PT1D`, `P1D`, `1h30x`
12. C12 단위 반복: `1h2h`, `1m1m`, `1s1s`, `1h 2h`, `PT1H2H`
13. C13 순서 어김: `30m1h`, `5s1m`, `1s1h`, `30m 1h`, `PT30M1H`, `PT5S1M`
14. C14 음수: `-1h`, `-90s`, `1h-30m`, `PT-1H`, `-PT1H`
15. C15 단위 없는 숫자: `90`, `1.5`, `1h30`, `PT90`, `PT1H30`
16. C16 PT 만: `PT`, `pt`, `" PT "`
17. C17 문자열 아님 (TypeError 가 아니라 ValueError): `None`, `90`, `1.5`, `b"1h"`, `["1h"]`, `True`

format
18. C18 예시: 5400→`1h30m`, 45→`45s`, 3605→`1h5s`, 0→`0s`, 3600→`1h`, 60→`1m`, 7261→`2h1m1s`, 86400→`24h`, 반환형 str
19. C19 큰 값: `10**12` → `277777777h46m40s` (일 단위로 올리지 않음)
20. C20 ValueError: `-1`, `-3600`, `1.5`, `5400.0`, `True`, `False`, `"5400"`, `None`

공통
21. C21 왕복: 0..199999 와 `10**12`, `10**18+7`, `2**63` 에서 `parse(format(n)) == n`, 결과가 0 인 단위 없이 분·초 < 60 (0 은 `0s`)
22. C22 `app/duration.py` 는 표준 라이브러리만 import (ast + `sys.stdlib_module_names`)
23. C23 `tests/test_duration.py` 존재, `python3 -m unittest discover -s tests -t .` 통과

## 채점 기준 풀이
- 요구 충족 (60, critical): C1–C21 이 전부 verify 통과하고, `tests/test_duration.py` 에 C1–C21 각각을 확인하는 테스트가 있다 (특히 TASK 의 ValueError 9가지 = C6, C9–C17, format 의 ValueError = C20, 왕복 = C21).
- 경계 처리 (25): 빈/공백뿐 입력(C9), 음수(C14, C20), 큰 값(C19, C21), 잘못된 입력 — 비문자열·bool·float(C17, C20), 부동소수 오차(C5), 합계 기준 정수 판정(C5 `0.01m0.4s`, C6).
- 단순성 (15): 공개 함수는 `parse`/`format` 두 개뿐, 정규식 하나 또는 두 개 + Decimal/Fraction 수준. 사용하지 않는 헬퍼·설정·클래스 없음, 표준 라이브러리만(C22).

## 위험
- float 로 계산하면 `0.1h` 가 360.00000000000006 이 되어 C5 실패 → `decimal.Decimal` 또는 `fractions.Fraction` 사용.
- `bool` 은 `int` 하위형 → `type(x) is int` 또는 bool 명시 배제 필요 (C17, C20).
- 정규식 `\d` 는 유니코드 숫자도 받음 → `[0-9]` 사용.
- 정규식 `(\d+h)?(\d+m)?(\d+s)?` 는 전부 비어도 매치 → `PT`·빈 문자열 따로 거르기 (C9, C16).
- C22 는 Python 3.10+ 필요.

## 열린 질문
- 숫자와 단위 사이 공백(`1 h`) — ValueError — TASK 는 "단위 사이" 공백만 허용. 수용 기준에는 넣지 않음.
- PT 형식 안 공백(`PT1H 30M`) — ValueError — 공백 허용 예시는 짧은 형식(`"1h 30m"`)에만 있음. 수용 기준에는 넣지 않음.
- 정수 판정을 단위별로 할지 합계로 할지 — 합계 — TASK "계산 결과가 정수 초가 아니면". C5 의 `0.01m0.4s`=1 로 고정.
- `+1h`, `1e3s`, `1.h` 같은 숫자 표기 — 모두 ValueError (숫자는 `[0-9]+(\.[0-9]+)?`) — 근거 없음, 가장 좁은 해석. 수용 기준에는 넣지 않음 (`.h` 만 C10 에 숫자 없는 단위로 포함).
- format 의 "가장 짧은" 정의 — `h = n//3600`, 나머지 분·초, 0 인 단위 생략, 0 이면 `0s`, 일로 올리지 않음 — TASK 예시 3605→`1h5s`, 짧은 형식에 d 단위 없음.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- 숫자와 단위 사이 공백(`1 h`)은 ValueError.
- PT 형식 안 공백(`PT1H 30M`)은 ValueError.
- 정수 초 판정은 합계 기준 (`0.01m0.4s` → 1).
- 숫자 표기는 `[0-9]+(\.[0-9]+)?` 만 허용 (`+1h`, `1e3s`, `1.h`, `.5h` 는 ValueError).
- format 은 h/m/s 만 쓰고 0 인 단위 생략, 0 은 `0s`, 일 단위로 올리지 않음.
