# allocate(total, ratios): 정수 금액을 비율대로 나누고 남은 몫은 최대 잔여 방식으로 1원씩 나눠 준다

## 목표
`src/allocate.js` 의 `allocate(total, ratios)` 를 TASK.md 규칙대로 구현하고, `test/` 에 `node:test` 테스트를 쓴다.
결과는 Number 정수 배열이며 합은 항상 `total`. 각 몫은 `floor(total*ratio/비율합)` (음의 무한대 쪽), 남은 금액은 버린 소수 부분이 큰 순서(같으면 앞쪽 먼저)로 1원씩.

## 범위 밖
- allocate 외 함수/모듈 추가, 다른 파일 리팩터링
- ratios 가 배열이 아닌 경우(null, 객체 등)의 별도 오류 처리
- 안전 정수 범위를 넘는 total 의 정확성 보장·별도 오류
- BigInt 입력/출력 지원
- README·문서 수정

## 바꿀 파일
- `src/allocate.js` — `allocate` 본체 구현 (`module.exports = { allocate }` 유지)
- `test/allocate.test.js` — 새로. `node:test` + `node:assert` 로 C1~C9 를 확인. 테스트 이름에 기준 id(C1 …)를 넣는다.

## 수용 기준
확인 명령은 모두 `.harness/spec.json` 의 `verify` (`node $H/spec.js verify` 로 실행).
1. C1 결과는 ratios 와 길이가 같은 Number 정수 배열이고, 합은 언제나 total 과 같다 — 여러 입력에서 합·길이·정수 여부 확인
2. C2 내림 뒤 소수 부분 큰 순으로 1원씩 — `allocate(100,[1,2,3])` → `[17,33,50]`, `allocate(5,[2,1])` → `[3,2]`
3. C3 소수 부분이 같으면 앞쪽 먼저 — `allocate(10,[1,1,1])` → `[4,3,3]`, `allocate(10,[1,3])` → `[3,7]`
4. C4 음수 total — `allocate(-5,[1,1])` → `[-2,-3]`, `allocate(-10,[1,1,1])` → `[-3,-3,-4]`
5. C5 비율 0 은 0 (+0, `-0` 아님) — `allocate(-5,[0,1])` → `[0,-5]` (deepStrictEqual 은 -0 과 0 을 구분)
6. C6 RangeError — 빈 ratios, 음수 비율, 비율 합 0, total 이 1.5/NaN/Infinity/'5', 비율이 NaN/Infinity/'1'
7. C7 입력 배열을 바꾸지 않고 새 배열을 돌려준다 (얼린 배열도 받는다)
8. C8 큰 금액 — `allocate(MAX_SAFE_INTEGER,[3,7])` → `[2702159776422297,6305039478318694]` 등. 중간 곱이 2^53 을 넘어도 정확해야 한다
9. C9 정수가 아닌 비율 — `allocate(10,[0.25,0.75])` → `[3,7]`, `allocate(3,[0.1,0.1,0.1])` → `[1,1,1]`
10. C10 `test/*.test.js` 가 `node:test` 를 쓰고 `npm test` 통과
11. C11 외부 패키지 없음 (package.json 의존성 없음, src 에 상대경로·node: 외 require 없음)

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 8개 규칙(합 보존, 내림 방향, 소수 큰 순 분배, 동점은 앞쪽, 음수 total, 0 비율, RangeError 5종, 입력 불변, MAX_SAFE_INTEGER)이 각각 `test/` 의 테스트로 확인되고 C1~C11 verify 가 모두 통과한다. RangeError 5종은 각각 따로 테스트되어야 한다.
- 경계 처리 (25): 빈 배열, 음수 total/비율, total 0, 0 비율(-0 안 나옴), MAX_SAFE_INTEGER 와 ±방향, NaN·Infinity·문자열 입력, 정수가 아닌 비율.
- 단순성 (15): 함수 하나 + 필요한 최소 헬퍼. 쓰지 않는 분기·옵션·클래스·외부 의존이 없다. 검증 → 정확한 정수 연산 → 내림 → 잔여 분배의 흐름이 바로 읽힌다.

## 위험
- `total*ratio` 가 2^53 을 넘으면 Number 곱셈이 부정확하다. 권장: 정수 연산을 BigInt 로 하고 결과만 Number 로 돌린다.
- BigInt `/` 는 0 쪽으로 자른다. 음수 total 에서는 나머지가 음수면 몫에서 1 빼고 나머지에 비율합을 더해 음의 무한대 내림·0 이상 나머지로 맞춘다. 잔여 순위는 이 나머지(0 ≤ r < 비율합)로 비교하면 정확하다.
- 정수가 아닌 비율(예: 0.1)을 Number 로 나누면 동점 판정이 흔들린다. 권장: 모든 유한 double 은 정수×2^-k 이므로, 각 비율을 정수가 될 때까지 2배 한 뒤(정확한 연산) 공통 2의 거듭제곱으로 맞춰 BigInt 로 바꾼다. 몇 줄이면 된다.
- 부동소수 경로에서는 0 비율 항목이 `-0` 이 될 수 있다 (C5 에서 걸림).
- TDD: 테스트를 먼저 쓰고 RED 를 확인한 뒤 소스를 쓴다. RED 이후 테스트 수정은 훅이 막는다 — 기대값은 위 수용 기준 숫자를 그대로 쓴다(직접 손계산 검증됨).

## 열린 질문
- 정수가 아닌 비율을 허용하나? — 허용하고 정확히 계산 (C9) — TASK.md 12행이 오류로 두는 것은 "유한한 숫자가 아님" 뿐이라 0.25 같은 비율은 유효 입력이다.
- 안전 정수를 넘는 정수 total(예: 1e20)은? — 별도 처리하지 않는다 (범위 밖, 테스트 안 함) — TASK.md 12행은 "정수가 아님" 만 오류, 14행은 MAX_SAFE_INTEGER 까지만 정확성을 요구. 오류를 추가하면 명세 밖 동작이 된다.
- ratios 가 배열이 아닐 때(null 등)? — 별도 처리하지 않는다 — TASK.md 에 규정 없음. 자연히 나는 TypeError 로 둔다.
- 비율 원소가 숫자 문자열('1')이면? — RangeError (C6) — TASK.md 12행 "유한한 숫자가 아님": 문자열은 숫자가 아니다. `typeof r === 'number' && Number.isFinite(r)` 로 판정.
- total 이 문자열 '5' 면? — RangeError (C6) — `Number.isInteger('5')` 가 false, "정수가 아님" 에 해당.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- 정수가 아닌 비율(0.25 등)은 허용하고 정확히 계산한다 (C9).
- 안전 정수 범위를 넘는 total 은 별도 처리하지 않는다 (범위 밖).
- ratios 가 배열이 아니면 별도 처리하지 않는다 (자연히 나는 오류 그대로).
- 비율이나 total 이 숫자 문자열('1', '5')이면 RangeError.
- 비율 0 항목은 -0 이 아니라 +0 을 받는다.
