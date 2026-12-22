# app/duration.py 에 기간 문자열 parse / format 구현 (TASK.md)

## 목표
`app/duration.py` 의 스텁 두 개를 채운다.
- `parse(text) -> int`: 짧은 형식(`1h30m`)과 ISO 8601 시간 형식(`PT1H30M`)을 초(int)로 바꾼다.
- `format(seconds) -> str`: 0 이상의 정수 초를 가장 짧은 짧은 형식으로 바꾼다.
- 모든 0 이상 정수 n 에서 `parse(format(n)) == n`.
표준 라이브러리만 쓴다. 테스트는 `tests/test_duration.py` 에 unittest 로 쓴다.

## 범위 밖
- 일(d)·주(w)·밀리초 단위, ISO 의 `P1D` 같은 날짜 부분, `P` 만 있는 형식
- `format` 에서 소수 출력, 일 단위로 올림(86400 은 `"24h"`)
- 다른 모듈에서 parse/format 사용, CLI, 패키지 설정
- `format` 이 내장 이름을 가리는 문제 해결(TASK.md 가 이 이름을 요구함)
- 로캘·현지화된 메시지, 오류 메시지 문구 (예외 타입만 따진다)

## 바꿀 파일
- app/duration.py — `parse`, `format` 본문 구현 (시그니처 유지)
- tests/test_duration.py — 새로. 아래 클래스·메서드 이름 그대로 쓴다

## 문법 정리 (구현과 테스트가 맞출 기준)
- 숫자: `[0-9]+(\.[0-9]+)?` — ASCII 숫자만. 부호·지수·밑줄·유니코드 숫자·`.5`·`1.` 은 안 된다.
  - 주의: 파이썬 `re` 의 `\d` 는 유니코드 숫자(`"١"`, `"１"`)도 잡고, `float("1_0")` 은 밑줄을 받는다. `[0-9]` 를 쓰거나 `re.ASCII` 를 켠다.
- 짧은 형식: `앞뒤 공백* (숫자 h)? 공백* (숫자 m)? 공백* (숫자 s)? 앞뒤 공백*`, 대소문자 무관, 최소 한 단위. 공백은 **단위와 다음 숫자 사이에만**. 숫자와 단위 사이(`"1 h"`)는 안 된다.
- ISO: `PT (숫자 H)? (숫자 M)? (숫자 S)?`, 대소문자 무관, 최소 한 단위, **안쪽 공백 없음**(앞뒤 공백만 무시).
- 값 계산은 정확한 소수 계산(`fractions.Fraction` 또는 `decimal.Decimal`)으로 한다. float 은 `1.1h` 에서 3960.0000000000005 가 되어 틀린다.
- 정수인지는 **합계**로 판단한다 (TASK: "계산 결과가 정수 초가 아니면").
- 반환은 `int` (float·bool 아님). 0 도 정상 결과다 (`parse("0s") == 0` 은 round-trip 에 필요).
- 문자열이 아닌 입력(`None`, `5`, `b"1h"`)은 `TypeError` 가 아니라 `ValueError`.
- format: `int` 이고 `bool` 이 아니며 0 이상이어야 한다. `5.0` 같은 float 은 `ValueError`. 0 아닌 단위만 h→m→s 순으로 이어 붙이고 0 이면 `"0s"`.

## 수용 기준
테스트 파일: `tests/test_duration.py`, `from app.duration import parse, format` (내장 `format` 을 가리므로 필요하면 `from app import duration` 후 `duration.format`).
각 기준의 확인 명령은 spec.json 의 verify 와 같다.

1. (C1) 짧은 형식 예시: `"1h30m"`→5400, `"90s"`→90, `"2h"`→7200, `"1h5s"`→3605, `"45m"`→2700, `"1m30s"`→90, `"1h1m1s"`→3661 — `TestParseShort.test_examples`
2. (C2) 단위 사이 공백 허용: `"1h 30m"`→5400, `"1h  30m"`→5400, `"1h 30m 5s"`→5405, `"1h\t5s"`→3605 — `TestParseShort.test_space_between_units`
3. (C3) 대소문자 무관: `"1H30M"`, `"1h30M"`→5400, `"90S"`→90 — `TestParseShort.test_case_insensitive`
4. (C4) ISO 예시: `"PT1H30M"`→5400, `"pt45s"`→45, `"PT2H"`→7200, `"PT1H5S"`→3605, `"Pt1m"`→60, `"PT1H1M1S"`→3661 — `TestParseIso.test_examples`
5. (C5) 소수: `"1.5h"`→5400, `"1.1h"`→3960, `"0.5m"`→30, `"2.5s"` 아님(아래 C6), `"PT1.5H"`→5400, `"0.25h 0.5m"`→930; 결과 타입이 `int` 이고 `bool` 아님 — `TestParseDecimal.test_decimal_values`, `TestParseDecimal.test_returns_int`
6. (C6) 정수 초가 아니면 ValueError: `"0.5s"`, `"1m0.5s"`, `"0.001h"`(3.6초), `"PT0.5S"`; 합계가 정수면 통과: `"0.01m0.4s"`→1 — `TestParseDecimal.test_non_integer_seconds`, `TestParseDecimal.test_integrality_checked_on_total`
7. (C7) 앞뒤 공백 무시: `"  1h30m  "`, `"\t1h30m\n"`, `" PT1H30M "`→5400 — `TestParseShort.test_strip_whitespace`
8. (C8) 빈 문자열·공백만 → ValueError: `""`, `"   "` — `TestParseErrors.test_empty`
9. (C9) 숫자 없는 단위·단위 없는 숫자 → ValueError: `"h"`, `"m"`, `"PTH"`, `"90"`, `"1h30"`, `"PT90"` — `TestParseErrors.test_unit_without_number`, `TestParseErrors.test_number_without_unit`
10. (C10) 모르는 단위 → ValueError: `"1d"`, `"1x"`, `"1hr"`, `"P1H"`, `"PT1D"` — `TestParseErrors.test_unknown_unit`
11. (C11) 단위 반복·순서 어김 → ValueError: `"1h2h"`, `"1h 2h"`, `"30m1h"`, `"5s1m"`, `"PT1H2H"`, `"PT30M1H"` — `TestParseErrors.test_repeated_unit`, `TestParseErrors.test_wrong_order`
12. (C12) 음수·부호 → ValueError: `"-1h"`, `"1h-30m"`, `"PT-1H"`, `"+1h"` — `TestParseErrors.test_negative`
13. (C13) `PT` 만 → ValueError: `"PT"`, `"pt"`, `" PT "` — `TestParseErrors.test_pt_only`
14. (C14) 문자열 아님 → ValueError: `None`, `5`, `1.5`, `b"1h"`, `["1h"]` — `TestParseErrors.test_not_string`
15. (C15) 숫자 문법 엄격 (가정 A1·A3): `".5h"`, `"1.h"`, `"1e3s"`, `"1_000s"`, `"１h"`(전각), `"١h"`(아랍 숫자), `"1.5.5h"`, `"1 h"`(숫자-단위 사이 공백), `"PT 1H"`, `"PT1H 30M"`(ISO 안쪽 공백) → ValueError — `TestParseEdge.test_strict_number_and_spacing`
16. (C16) 경계 값: `"0h"`→0, `"0s"`→0, `"0h0m0s"`→0, `"01h"`→3600, `"1000000h"`→3600000000, `"PT0S"`→0 — `TestParseEdge.test_zero_and_large`
17. (C17) format 예시: 5400→`"1h30m"`, 45→`"45s"`, 3605→`"1h5s"`, 0→`"0s"`, 3600→`"1h"`, 60→`"1m"`, 3661→`"1h1m1s"`, 86400→`"24h"`, 59→`"59s"` — `TestFormat.test_examples`
18. (C18) format 잘못된 입력 → ValueError: -1, 1.5, 5.0, `True`, `False`, `"5"`, `None` — `TestFormat.test_invalid`
19. (C19) round-trip: 0..10000 전부와 86399, 86400, 10**9, 10**12 에서 `parse(format(n)) == n` — `TestRoundTrip.test_round_trip`
20. (C20) 표준 라이브러리만 import — AST 로 import 이름을 `sys.stdlib_module_names` 와 대조하는 명령
21. (C21) 빌드와 전체 테스트 통과 — `python3 -m compileall -q app && python3 -m unittest discover -s tests -t .`

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 parse 짧은 형식·ISO·소수·정수 아님 오류·앞뒤 공백·오류 9종, format 예시·오류, round-trip 이 C1–C14, C17–C19 테스트로 전부 확인되고 통과한다. `ValueError` 대신 `TypeError` 등 다른 예외를 내면 미충족.
- 경계 처리 (25): 빈 값·공백만(C8), 음수·부호(C12, C18), 큰 값(C16, C19), 잘못된 입력 — 소수 문법·유니코드 숫자·밑줄·지수(C15), float 오차(`1.1h`, C5), `bool`·float 정수값(C18), 0 결과(C16).
- 단순성 (15): 정규식 하나(또는 형식별 하나씩)와 짧은 계산으로 끝난다. 쓰이지 않는 헬퍼·클래스·설정·로깅·외부 의존이 없다. 명세 밖 단위(d, w)를 넣지 않는다.

## 위험
- `re` 의 `\d` 가 유니코드 숫자를 받아들이고 `float()`/`Decimal()` 이 `"1_0"`·`"١"` 을 받는다. `[0-9]` 로 막아야 C15 통과.
- float 계산이면 `"1.1h"` 가 3960.0000000000005 로 정수 판정 실패. Fraction/Decimal 필요.
- 모든 단위가 선택적인 정규식은 빈 문자열이나 `"PT"` 를 통과시킨다. 최소 한 단위 검사 필요.
- `$` 는 끝 개행 앞에서도 맞는다. `re.fullmatch` 를 쓰거나 strip 뒤 매칭.
- `isinstance(True, int)` 가 참이라 format 의 bool 거부를 따로 해야 한다.
- 테스트 파일에서 `format` 을 import 하면 내장 `format` 을 가린다. 테스트 안에서 내장 format 을 쓰지 않으면 문제없음.

## 열린 질문
- `.5h`, `1.h` 허용? — 거부 — TASK 예시 `"1.5h"` 는 정수부·소수부가 모두 있는 형태뿐. 좁은 문법이 round-trip·검증에 안전.
- `"0h"` 등 0 값 단위 허용, parse 결과 0 허용? — 허용 — TASK 의 `format(0) == "0s"` 와 `parse(format(n)) == n` 때문에 `parse("0s") == 0` 은 필수이고, 단위별로 0 만 막을 근거는 TASK 에 없다.
- ISO 안쪽 공백(`"PT 1H"`, `"PT1H 30M"`) 허용? — 거부 — TASK 는 "단위 사이 공백 허용"을 짧은 형식 항목에만 적었고, ISO 8601 은 공백을 두지 않는다.
- 숫자와 단위 사이 공백(`"1 h"`) 허용? — 거부 — TASK 가 허용한 것은 "단위 사이 공백"뿐.
- 단위 사이 공백이 여러 칸·탭이어도 되나? — 허용(공백 문자 0개 이상) — "공백 허용"에 개수 제한이 없고, 앞뒤 공백 무시와 같은 취급이 단순하다.
- 지수·밑줄·유니코드 숫자·`+` 부호? — 모두 ValueError — TASK 예시는 모두 ASCII 십진수이고, `+` 는 음수 규칙과 같은 부호 취급.
- format 에 `5.0` 같은 정수값 float? — ValueError — TASK "정수가 아닌 값(`bool` 포함)"은 타입 기준으로 읽힌다 (bool 은 값으로는 정수인데도 거부하라고 명시).
- 정수 판정을 단위별로? 합계로? — 합계 — TASK "계산 결과가 정수 초가 아니면".
- 문자열 아닌 입력의 예외 타입 — ValueError — TASK 에 명시.
- 선행 0 (`"01h"`) — 허용 — 거부할 근거 없음, 숫자 문법 `[0-9]+` 그대로.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- A1 숫자 문법은 `[0-9]+(\.[0-9]+)?` (`.5h`, `1.h`, 지수, 밑줄, 유니코드 숫자, `+` 거부)
- A2 0 값 단위와 0 결과 허용
- A3 ISO 형식 안쪽 공백 거부, 숫자-단위 사이 공백 거부, 짧은 형식 단위 사이 공백은 개수 무관 허용
- A4 format 은 `int`(bool 제외)만 받는다. `5.0` 거부
- A5 정수 판정은 합계 기준
