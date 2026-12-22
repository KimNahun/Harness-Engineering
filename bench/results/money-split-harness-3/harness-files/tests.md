# tests: test/allocate.test.js

| 기준 | 테스트 이름 |
|---|---|
| C1 | C1 길이·정수·합 보존 |
| C2 | C2 내림 후 소수 부분 큰 순 분배 |
| C3 | C3 소수 부분이 같으면 앞쪽 먼저 |
| C4 | C4 음수 total |
| C5 | C5 비율 0 은 +0 |
| C6 | C6 RangeError x5 (빈 ratios / 음수 비율 / 비율 합 0 / 정수 아닌 total / 유한하지 않은 비율), 각각 별도 테스트 |
| C7 | C7 입력 불변, 새 배열 반환, 얼린 배열 허용 |
| C8 | C8 MAX_SAFE_INTEGER 정확성 |
| C9 | C9 정수가 아닌 비율 |

## RED 출력 요약
스텁이 Error('not implemented') 를 던져 전부 실패. C6 은 "RangeError 인스턴스여야 하나 Error 를 받음".

## 테스트 밖
C10 (npm test 통과), C11 (외부 패키지 없음) 은 verify 명령으로 확인.
