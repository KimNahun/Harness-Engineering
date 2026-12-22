# tests: test/allocate.test.js

| 기준 | 테스트 이름 |
|---|---|
| C1 | C1 기본 배분 |
| C2 | C2 음수 total 은 내림하고 소수 큰 순으로 남은 금액 배분 |
| C3 | C3 비율 0 항목은 +0 |
| C4 | C4 잘못된 입력은 RangeError |
| C5 | C5 입력 배열을 바꾸지 않는다 |
| C6 | C6 MAX_SAFE_INTEGER 정확한 값 / C6 큰 금액 BigInt 검산 |
| C7 | C7 정수 아닌 비율은 십진 표기로 정확히 계산 |
| C8 | C8 외부 패키지가 없고 allocate 만 export (npm test 전체 통과는 verify 명령으로 확인) |

## 실패 출력 요약
스텁이 `Error('not implemented')` 를 던져 C1–C7 실패. C4 는 RangeError 가 아니라 Error 라 실패. C8 은 이미 통과(구조 확인용).

## 테스트로 못 다룬 것
없음 (C8 의 build/npm test 는 verify 명령).
