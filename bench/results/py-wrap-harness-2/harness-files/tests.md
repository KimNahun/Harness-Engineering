# tests

파일: tests/test_wrap.py, 클래스 TestWrap. 기준 Cn -> 메서드 test_cn_* (spec.md 표와 동일, C1~C14).

| 기준 | 테스트 |
|---|---|
| C1 | test_c1_char_width |
| C2 | test_c2_split_on_space_within_width |
| C3 | test_c3_tab_is_separator |
| C4 | test_c4_collapse_spaces |
| C5 | test_c5_strip_line_edges |
| C6 | test_c6_break_long_word |
| C7 | test_c7_wide_char_moves_to_next_line |
| C8 | test_c8_continue_after_long_word_tail |
| C9 | test_c9_newline_forces_break |
| C10 | test_c10_empty_paragraph |
| C11 | test_c11_empty_text |
| C12 | test_c12_width_too_small |
| C13 | test_c13_width_not_int |
| C14 | test_c14_large_width |

실패 출력: 14개 전부 실패 (errors=204, subTest 포함). 스텁이 NotImplementedError 를 내기 때문.
C15 는 빌드·전체 테스트·import 검사라 별도 테스트 없음 (verify 명령이 직접 확인).
