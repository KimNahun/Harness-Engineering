판정: 합격
가중 점수: 8.75 / 10 (합격선 7.5) — 평가자 머리글은 8.9 로 적었으나 본문 계산식 (9×60 + 8×25 + 9×15)/100 = 8.75 를 따른다.

## 명령 결과
- build (`node --check src/*.js`) 통과 · lint 없음 · test (`node --test`) 34/34 통과 · `spec.js verify` 17/17 통과
- 직접 확인: qty/rate 가 Infinity·NaN → RangeError, 1e10 금액 + percent 33 + gold → {10000000000, 3501000000, 0, 6499000000}, 빈 items + fixed + gold → {0,0,0,0}
- TDD: red.json 의 실패는 `Error: not implemented` (기능 부재)

## 수용 기준
C1~C17 모두 통과 (근거: test/cart.test.js 각 `C<n>:` 테스트, C17 은 build·test 명령)

## 항목별 점수
- 요구 충족 (60%, 치명): 9 — 빈 items + 유효 쿠폰 → {0,0,0,0} 단언 테스트가 없음 (동작은 맞음)
- 경계 처리 (25%): 8 — qty 의 NaN·Infinity, rate·amount 의 Infinity·문자열 테스트 없음 (구현은 Number.isInteger 로 막음)
- 단순성 (15%): 9 — total + 검증 헬퍼 2개 + 상수 2개, 불필요 분기 없음

## 고칠 것
1. (합격 무관) 빈 items 에 유효 쿠폰·gold 를 붙인 입력이 {0,0,0,0} 인지 단언하는 테스트 추가
2. (합격 무관) qty·rate·amount 에도 NaN·Infinity·문자열 숫자 → RangeError 테스트 추가

## 규칙 후보
- 없음
