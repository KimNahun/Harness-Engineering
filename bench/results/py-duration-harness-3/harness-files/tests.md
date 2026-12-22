# 테스트 (RED)

파일: tests/test_duration.py (unittest)

| 기준 | 테스트 |
|---|---|
| C1..C17 | test_C1_short_form .. test_C17_non_string (TestParse) |
| 가정 | test_assumptions_invalid_forms |
| C18 | TestFormat.test_C18_examples |
| C19 | TestFormat.test_C19_large_no_days |
| C20 | TestFormat.test_C20_invalid |
| C21 | TestCommon.test_C21_roundtrip |
| C22 | TestCommon.test_C22_stdlib_only (스텁 상태에서는 통과) |
| C23 | 테스트 파일 존재 + discover 통과 (구현 후 확인) |

실패 출력: 스텁이 NotImplementedError 를 내므로 22개 테스트가 ERROR (동작 없음으로 인한 실패).
