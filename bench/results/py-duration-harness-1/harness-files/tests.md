# 테스트 표 (tests/test_duration.py)

| 기준 | 테스트 |
|---|---|
| C1 | TestParse.test_c1_short_form |
| C2 | TestParse.test_c2_iso_form |
| C3 | TestParse.test_c3_fractions_exact, test_c3_non_integer_total |
| C4 | TestParse.test_c4_surrounding_whitespace |
| C5 | TestParse.test_c5_invalid_inputs |
| C6 | TestFormat.test_c6_format |
| C7 | TestFormat.test_c7_format_invalid |
| C8 | TestFormat.test_c8_roundtrip |
| C9 | TestSource.test_c9_stdlib_only (스텁은 import 가 없어 지금도 통과, 회귀 방지용) |
| C10 | 파일 존재 + discover 실행 자체 |
| C11 | TestParse.test_c11_boundaries |

## 실패 요약
11 tests, errors=85. 전부 스텁의 NotImplementedError 로 실패 (import 오류 아님). C9 만 통과.
subTest 라서 실패 개수가 테스트 수보다 많다.

## 테스트로 못 다룬 기준
없음. A1(ISO 단위 사이 공백)은 구현 자유라 테스트하지 않음.
