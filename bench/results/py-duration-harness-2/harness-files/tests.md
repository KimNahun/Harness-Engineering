# 테스트 (RED)

파일: tests/test_duration.py (unittest, 23개 테스트)

| 기준 | 테스트 |
|---|---|
| C1 | TestParseShort.test_examples |
| C2 | TestParseShort.test_space_between_units |
| C3 | TestParseShort.test_case_insensitive |
| C4 | TestParseIso.test_examples |
| C5 | TestParseDecimal.test_decimal_values, test_returns_int |
| C6 | TestParseDecimal.test_non_integer_seconds, test_integrality_checked_on_total |
| C7 | TestParseShort.test_strip_whitespace |
| C8 | TestParseErrors.test_empty |
| C9 | TestParseErrors.test_unit_without_number, test_number_without_unit |
| C10 | TestParseErrors.test_unknown_unit |
| C11 | TestParseErrors.test_repeated_unit, test_wrong_order |
| C12 | TestParseErrors.test_negative |
| C13 | TestParseErrors.test_pt_only |
| C14 | TestParseErrors.test_not_string |
| C15 | TestParseEdge.test_strict_number_and_spacing |
| C16 | TestParseEdge.test_zero_and_large |
| C17 | TestFormat.test_examples |
| C18 | TestFormat.test_invalid |
| C19 | TestRoundTrip.test_round_trip |

## 실패 출력 요약
스텁이 NotImplementedError 를 내므로 23개 모두 실패 (errors=101, subTest 포함).

## 테스트로 못 다룬 기준
- C20 (표준 라이브러리만 import): spec.json 의 verify 명령으로 확인.
- C21 (빌드·전체 테스트): commands 로 확인.
