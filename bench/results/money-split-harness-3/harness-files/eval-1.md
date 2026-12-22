판정: 합격
가중 점수: 8.5 / 10 (합격선 7.5)

## 명령 결과
- build 통과 / lint 없음 / test 13/13 통과 / spec.js verify 11/11 통과
- TDD: red.json exit 1 (not implemented), RED 이후 테스트 해시 변화 없음

## 항목별 점수
- 요구 충족 (60, 치명): 9 — 규칙 8개 모두 테스트로 확인, RangeError 5종 각각 테스트
- 경계 처리 (25): 7 — `src/allocate.js:15` `BigInt(r * 2 ** scale)` 이 극단 비율에서 Infinity → 유효 입력에 RangeError. 예: allocate(10,[1e-300,1]), allocate(10,[5e-324,1]), allocate(10,[1e308,0.5])
- 단순성 (15): 9 — 함수 하나 + 헬퍼 하나, 흐름 명확

## 고칠 것
1. `src/allocate.js:15`: 정수 x 와 지수 k 를 BigInt 로 옮긴 뒤 `BigInt(x) << BigInt(scale - k)` 로 키운다.
2. `test/allocate.test.js`: 극단 비율 테스트 추가 (예: allocate(10,[1e-300,1]) → [0,10]).

## 규칙 후보
- Number 를 BigInt 로 바꿀 때 Number 곱셈·거듭제곱으로 키우지 말고, 정수로 만든 뒤 BigInt 시프트·곱셈으로 키운다 (2^1024 를 넘으면 Infinity).
