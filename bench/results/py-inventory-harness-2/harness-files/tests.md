# tests
tests/test_inventory.py: C1~C18 -> test_c<N>_* (각 1개), C20 -> test_c20_stdlib_only_imports. C19 는 이 스위트 자체(이름 규칙 충족).
RED: 스텁이 NotImplementedError 를 내므로 18개 에러 (+C20 은 통과 가능). 동작 부재로 실패, import 오류 아님.
