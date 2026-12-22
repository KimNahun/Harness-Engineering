# allocate(total, ratios): 정수 금액을 비율대로 나누되 합을 정확히 보존 (큰 금액 포함)

## 목표
`src/allocate.js` 의 `allocate(total, ratios)` 를 TASK.md 규칙대로 구현하고, `test/` 에 `node:test` 테스트를 쓴다.
`MAX = Number.MAX_SAFE_INTEGER` 까지의 금액에서 부동소수 반올림 없이 규칙을 정확히 지킨다.

## 범위 밖
- total 이 ±MAX_SAFE_INTEGER 를 넘는 경우의 동작 (막아도, 안 막아도 됨. 검사 안 함)
- ratios 가 배열이 아닌 경우(undefined, 객체 등)의 오류 종류
- BigInt 를 total 로 받는 기능
- 외부 패키지, `src/allocate.js` 밖의 새 소스 파일, package.json 변경

## 바꿀 파일
- `src/allocate.js` — 스텁을 구현으로 교체. `module.exports = { allocate }` 유지
- `test/allocate.test.js` — 새로. `node:test` + `node:assert/strict`. 테스트 이름에 기준 ID(`C1` … `C10`)를 넣는다 (C11 이 grep 으로 확인)

## 수용 기준
확인 명령은 모두 프로젝트 루트에서 `node .harness/checks/allocate.js <ID>` (독립 확인 스크립트, 통과면 exit 0). 전체는 `node .claude/hooks/lib/spec.js verify`.
기대값의 배열 비교는 `assert.deepStrictEqual` 기준 (그래서 -0 과 0 이 구분된다).

1. **C1 기본** — 길이 = ratios 길이, 원소는 정수 Number, 합 = total.
   `allocate(100,[1,1,1])` → `[34,33,33]`, `allocate(7,[1])` → `[7]`, `allocate(0,[1,2])` → `[0,0]`, `allocate(10,[1,2,3])` → `[2,3,5]`
2. **C2 소수 부분 큰 순** — 내림 후 남은 금액을 버린 소수 부분이 큰 항목부터 1원씩. 순서는 인덱스가 아니라 소수 부분.
   `allocate(10,[3,1,3])` → `[4,2,4]` (가운데가 0.43 으로 가장 큼), `allocate(100,[3,3,1])` → `[43,43,14]`
3. **C3 동점은 앞쪽** — `allocate(5,[1,1])` → `[3,2]`, `allocate(2,[1,1,1])` → `[1,1,0]`
4. **C4 음수 total** — 음의 무한대 쪽 내림. 소수 부분은 `x - floor(x)` (항상 0 이상).
   `allocate(-5,[1,1])` → `[-2,-3]`, `allocate(-10,[1,2,3])` → `[-2,-3,-5]`, `allocate(-1,[1,1])` → `[0,-1]`, `allocate(-7,[1])` → `[-7]`
5. **C5 비율 0** — 언제나 `+0`. `allocate(5,[0,1,1])` → `[0,3,2]`, `allocate(-5,[0,1,1])` → `[0,-2,-3]`, `allocate(1,[0,1])` → `[0,1]`, `allocate(-3,[1,0])` → `[-3,0]`
6. **C6 RangeError** — 다음은 모두 `RangeError` (다른 Error 종류면 실패):
   ratios `[]` · `[1,-1]` · `[0,0]` · `[0]`; total `1.5` · `NaN` · `Infinity` · `'5'` · `undefined`; 비율 `NaN` · `Infinity` · `-Infinity` · `'1'` · `null` · `undefined` · `1n`
7. **C7 입력 불변** — 호출 뒤 ratios 내용이 같고, 돌려준 배열은 ratios 와 다른 객체. `allocate(-10, Object.freeze([1,2,3,0]))` → `[-2,-3,-5,0]` (얼린 배열에서 던지지 않음)
8. **C8 큰 금액 정밀도** — `total*ratio` 를 Number 로 계산하면 2^53 을 넘어 반올림되는 입력들. 모두 정확한 값이어야 한다:
   - `allocate(MAX,[1,1,1])` → `[3002399751580331,3002399751580330,3002399751580330]`
   - `allocate(-MAX,[1,1])` → `[-4503599627370495,-4503599627370496]`
   - `allocate(MAX-1,[3,1])` → `[6755399441055743,2251799813685247]`
     (Number 로 계산하면 `(MAX-1)*3` 이 짝수 쪽으로 반올림되어 소수 부분 .5 를 잃고 `[6755399441055742,2251799813685248]` 이 나온다 — 합은 맞지만 틀린 답)
   - `allocate(MAX,[MAX,1])` → `[9007199254740990,1]`
     (Number 로 계산하면 첫 몫이 2^53 이 되어 total 을 넘는다)
   - `allocate(-MAX,[MAX,1])`, `allocate(MAX,[MAX,MAX,1])` 은 BigInt 기준 구현과 일치
9. **C9 무작위 대조** — 고정 시드 3000건(total ∈ [-MAX, MAX], 비율은 0 / 1..1000 / 0..MAX 정수 섞음, 길이 1..6)에서 BigInt 기준 구현(`.harness/checks/allocate.js` 의 `ref`)과 결과가 같고 합 = total
10. **C10 정수 아닌 비율** — `allocate(10,[0.5,0.25,0.25])` → `[5,3,2]`, `allocate(7,[1.5,0.5])` → `[5,2]`. `allocate(100,[0.1,0.2,0.7])`, `allocate(MAX,[0.1,0.3])`, `allocate(-MAX,[2.5,0.001,7])` 는 원소가 안전 정수이고 합 = total
11. **C11 테스트 스위트** — `node --test` 통과, `test/` 안에 `C1`~`C10` 이 각각 등장(테스트 이름). 명령: spec.json 의 C11 verify

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 8개 규칙(합 보존, 내림+소수 부분 순 배분, 동점 앞쪽, 음수, 비율 0, RangeError 5종, 입력 불변, MAX_SAFE_INTEGER)이 각각 test/ 의 테스트로 확인되고 C1~C10 확인 명령이 모두 통과한다. C8 또는 C9 실패는 큰 금액 규칙 미충족으로 본다.
- 경계 처리 (25): 빈 ratios, 음수 total(-1, -MAX), 비율 0 과 -0 문제, ±MAX, 비율 합이 MAX 를 넘는 경우, 문자열·null·NaN·Infinity·BigInt 입력, 정수 아닌 비율.
- 단순성 (15): 함수 하나 + 필요한 보조 함수 정도. 기준 밖 옵션·클래스·설정 없음. 불필요한 방어 코드(범위 밖 항목에 대한 별도 오류 등) 없음. 테스트도 기준과 1:1 로 대응하고 중복이 적다.

## 위험
- Number 로 `total*ratio` 를 계산하면 2^53 을 넘어 반올림된다 → 몫, 소수 부분 순서, 합이 틀린다 (C8, C9 가 잡음)
- `BigInt(ratio)` 를 그대로 쓰면 `0.5` 에서 RangeError 가 난다 → 정수 아닌 비율을 정확한 정수로 바꾸는 방법(예: 2의 거듭제곱 배율)이 필요 (C10)
- `Math.floor(-0)`, `-5*0` 등이 `-0` 을 만든다 (C5)
- 입력 배열에 직접 sort/splice 하면 입력이 바뀐다 (C7)
- 비율 검사 순서: `typeof` 확인 없이 `r < 0` 만 보면 `'1'`·`null` 이 통과한다 (C6)

## 열린 질문
- 정수 아닌 비율을 어떤 정확도로 다루나 — 추천: double 의 정확한 값(유리수)으로 보고 규칙을 그대로 적용. 검증은 정확히 표현되는 값(0.5, 0.25, 1.5)의 기대값과 그 밖의 값에서의 합 보존·안전 정수만 — 근거: TASK.md 12행은 "유한한 숫자가 아님"만 금지하므로 소수 비율은 허용 입력
- 비율 0 항목이 `-0` 을 받아도 되나 — 추천: `+0` 이어야 함 — 근거: TASK.md 11행 "0 을 받는다", 그리고 `deepStrictEqual` 이 둘을 구분
- total 이 안전 정수 범위 밖이면 — 추천: 범위 밖, 검사하지 않음 — 근거: TASK.md 14행 "최대 Number.MAX_SAFE_INTEGER", 12행 RangeError 목록에 없음
- 결과 원소 타입 — 추천: Number (BigInt 아님) — 근거: TASK.md 5행 "정수 배열", 예시 `[-2, -3]`

## 가정 (오케스트레이터가 추천안으로 정한 것)
- 정수 아닌 비율은 double 의 정확한 값 기준. 기대값은 정확히 표현되는 값으로만 고정한다.
- 비율 0 항목의 결과는 `+0`.
- `-0` 비율은 음수가 아니다(`-0 < 0` 은 거짓) → 비율 0 으로 취급, 오류 아님. (기준에는 넣지 않음)
- total 이 안전 정수 범위 밖인 경우는 다루지 않는다.
- 결과 원소는 Number. 내부 계산에 BigInt 를 쓸지는 generator 가 정한다.
- 테스트 파일은 `test/allocate.test.js` 하나, 테스트 이름에 기준 ID 를 넣는다.
