# 테스트 (RED)

파일: tests/test_inventory.py (27개 메서드, 현재 전부 NotImplementedError 로 실패)

| 기준 | 테스트 |
|---|---|
| C1 | test_C1_add_stock_accumulates, test_C1_unknown_sku_is_zero |
| C2 | test_C2_reserve_reduces_available_only, test_C2_reserve_exact_available_succeeds |
| C3 | test_C3_insufficient_stock_is_exception_subclass, _insufficient_raises_and_state_unchanged, _unknown_sku_raises_insufficient, _failed_id_not_recorded |
| C4 | test_C4_same_request_retry_returns_true_once, test_C4_retry_true_even_if_stock_now_short |
| C5 | test_C5_different_qty_raises_value_error, _different_sku_raises_value_error, _value_error_takes_priority_over_insufficient |
| C6 | test_C6_reserve_after_release_raises, test_C6_reserve_after_commit_raises |
| C7 | test_C7_release_restores_available, _release_unknown_id_key_error, _second_release_no_change, _release_committed_value_error |
| C8 | test_C8_commit_reduces_on_hand_keeps_available, _commit_unknown_id_key_error, _second_commit_no_change, _commit_released_value_error |
| C9 | test_C9_add_stock_bad_qty, _add_stock_bad_qty_new_sku, _reserve_bad_qty, _huge_int_ok |

실패 요약: Ran 27, FAILED (errors=44; subTest 포함), 원인은 스텁의 NotImplementedError. 
(test_C3_insufficient_stock_is_exception_subclass 는 스텁에서도 통과한다. 동작 기준이 아니라 타입 확인.)

테스트 밖: C10 (ast 검사), C11 (빌드+전체 테스트)는 spec.json verify 명령으로 확인.
