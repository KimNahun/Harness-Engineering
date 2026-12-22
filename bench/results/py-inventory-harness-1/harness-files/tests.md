# 테스트 표
파일: tests/test_inventory.py (클래스 TestC01..TestC09, 테스트 이름에 C1..C9 포함)

| 기준 | 클래스 |
|---|---|
| C1 | TestC01StockAndQuery |
| C2 | TestC02Reserve |
| C3 | TestC03Insufficient (A1 포함) |
| C4 | TestC04IdempotentReserve |
| C5 | TestC05ConflictingReserve |
| C6 | TestC06ReserveAfterFinal |
| C7 | TestC07Release |
| C8 | TestC08Commit |
| C9 | TestC09InvalidQty (A2, A3) |
| C10 | 테스트 없음, spec.json verify 명령으로 확인 |

실패 요약: 36개 실행, 스텁이 NotImplementedError 를 던져 49건 error (동작 부재로 인한 RED).
