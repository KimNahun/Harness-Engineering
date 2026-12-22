# allocate(total, ratios): 정수 금액을 비율대로 나누되 합을 정확히 맞춘다

## 목표
`src/allocate.js` 의 스텁 `allocate(total, ratios)` 를 TASK.md 규칙대로 구현한다. 정수 `total` 을 `ratios` 비율로 나눈 Number 정수 배열을 돌려주고, 합은 언제나 `total` 과 같다. 큰 금액(±`Number.MAX_SAFE_INTEGER`)과 정수가 아닌 비율에서도 내림과 소수 부분 비교가 **정확**해야 하므로 계산은 전부 BigInt 로 한다.

### 계산 방법 (정해 둔 것)
1. 검증 (순서대로, 모두 `RangeError`)
   - `Number.isInteger(total)` 이 아니면 (1.5, NaN, ±Infinity, 문자열 '5' 등)
   - `ratios.length === 0`
   - 각 비율이 `typeof r === 'number' && Number.isFinite(r)` 가 아니면 (NaN, Infinity, '1', null, undefined)
   - 각 비율이 `r < 0` 이면 (-0 은 0 으로 취급, 허용)
   - 비율 합이 0 이면
2. 비율을 정확한 정수로 바꾼다: 각 비율을 `String(r)` 의 **십진 표기** 그대로 해석해 `(BigInt 가수, 10 의 지수)` 로 만든다. `String` 결과는 `"3"`, `"0.25"`, `"1e-7"`, `"1.5e+21"` 같은 꼴이므로 `/^(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/` 한 정규식으로 풀 수 있다. 가장 작은 지수에 맞춰 10 의 거듭제곱을 곱해 모두 BigInt 정수 가중치 `w_i` 로 만든다. `W = Σ w_i`.
3. `T = BigInt(total)`. 각 항목 `n_i = T * w_i`, 몫 `q_i = floorDiv(n_i, W)` (음의 무한대 쪽: BigInt `/` 는 0 쪽으로 잘리므로 나머지가 음수면 1 을 뺀다), 나머지 `r_i = n_i - q_i * W` (항상 `0 ≤ r_i < W`). 모든 항목의 분모가 같은 `W` 이므로 소수 부분 비교는 `r_i` 비교로 정확하다.
4. 남은 금액 `k = T - Σ q_i` (0 ≤ k < 항목 수). `r_i` 큰 순, 같으면 인덱스 작은 순으로 앞 `k` 개에 1 을 더한다.
5. `Number(q_i)` 로 바꿔 새 배열을 돌려준다. 입력 배열은 읽기만 한다. 결과에 `-0` 이 나오지 않는다 (BigInt 에서 오므로 자연히 +0).

비율 0 항목은 `r_i = 0` 이고, 소수 부분 합이 `k` 이므로 `r_i > 0` 인 항목이 언제나 `k` 개 이상 있다 → 0 비율 항목은 1 원을 받지 않는다 (별도 분기 불필요).

## 범위 밖
- BigInt 로 `total` 받기, 결과를 BigInt 로 돌려주기
- `ratios` 가 배열이 아닐 때 어떤 오류를 던질지 (지정하지 않음, 테스트하지 않음)
- `|total| > MAX_SAFE_INTEGER` 인 정수의 거부/지원 (지정하지 않음, 테스트하지 않음)
- allocate 외 함수 export, 다른 모듈, 하네스·package.json 수정

## 바꿀 파일
- `src/allocate.js` — 스텁을 위 계산 방법으로 구현. export 는 그대로 `{ allocate }`. 도우미 함수가 필요하면 같은 파일 안 비공개 함수로.
- `test/allocate.test.js` — 새로. `node:test` + `node:assert/strict`. **테스트 이름은 반드시 기준 id + 공백으로 시작** (`test('C1 기본 배분', ...)`). 한 기준에 여러 테스트가 있어도 되며 모두 `Cn ` 접두를 붙인다. 중첩 describe 를 쓰지 말고 최상위 `test` 로 (name-pattern 필터가 확실히 걸리도록).

## 수용 기준
확인 방법은 모두 `.harness/spec.json` 의 verify 명령 (`node --test --test-reporter=tap --test-name-pattern='^Cn ' test/allocate.test.js` 가 통과하고 pass 가 1 개 이상). 값 비교는 `assert.deepStrictEqual` (-0 과 0 을 구분).

1. C1 기본 배분 — `allocate(100,[1,1,1])` → `[34,33,33]`, `allocate(10,[1,2,4])` → `[1,3,6]`, `allocate(7,[3])` → `[7]`, `allocate(0,[1,2])` → `[0,0]`, `allocate(2,[1,1,1])` → `[1,1,0]`
2. C2 음수 total 내림·순서 — `allocate(-5,[1,1])` → `[-2,-3]`, `allocate(-100,[1,1,1])` → `[-33,-33,-34]`, `allocate(-7,[1,0,2])` → `[-2,0,-5]`
3. C3 비율 0 은 +0 — `allocate(10,[0,1,1])` → `[0,5,5]`, `allocate(1,[0,1,1])` → `[0,1,0]`, `allocate(2,[0,1,1,1])` → `[0,1,1,0]`, `allocate(-9,[0,1])` → `[0,-9]`
4. C4 RangeError — `[]`, `[-1,2]`, `[0,0]`, total `1.5`/`NaN`/`Infinity`/`'5'`, 비율 `NaN`/`Infinity`/`'1'`/`null`. `assert.throws(fn, RangeError)` 로 각각.
5. C5 입력 불변 — `Object.freeze([1,2,3])` 로 호출해도 동작, 호출 뒤 내용 동일, 결과 `!==` 입력.
6. C6 큰 금액 — `M = Number.MAX_SAFE_INTEGER`: `allocate(M,[1,1,1])` → `[3002399751580331,3002399751580330,3002399751580330]`, `allocate(M,[1,2])` → `[3002399751580330,6004799503160661]`, `allocate(-M,[1,1])` → `[-4503599627370495,-4503599627370496]`. 추가로 ±M 과 여러 정수 비율(예: `[1,1,1,1,1,1,1]`, `[3,7,11]`, `[1,M]`, `[M-1,M-2,1]`)에서 결과를 BigInt 로 검산: 합이 total 과 같고, 각 몫이 `floor(total*r/sum)` (BigInt 로 계산) 또는 그 +1 이고, +1 받은 항목의 나머지가 못 받은 항목의 나머지보다 크거나(같으면 인덱스가 앞) 하다.
7. C7 정수 아닌 비율 — `allocate(3,[0.1,0.2,0.3])` → `[1,1,1]`, `allocate(10,[0.1,0.2,0.3])` → `[2,3,5]` 이고 `allocate(10,[1,2,3])` 과 같음, `allocate(100,[0.5,0.25,0.25])` → `[50,25,25]`, `allocate(5,[1e-7,1e-7])` → `[3,2]`, `allocate(1,[1e300,1])` → `[1,0]`
8. C8 전체 — `node --check src/allocate.js && npm test` 통과, package.json 에 dependencies/devDependencies 없음.

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 8 개 항목(합 일치, 음의 무한대 내림, 소수 큰 순·동률 앞쪽, 음수 total, 0 비율, RangeError 5 종, 입력 불변, MAX_SAFE 규모)이 각각 C1–C8 테스트로 확인되고 모두 통과하는가.
- 경계 처리 (25): 빈 배열·0 total·음수 total·-0 결과 없음·MAX_SAFE 규모·0.1 같은 소수 비율·아주 크거나 작은 비율(1e300, 1e-7)·잘못된 타입 입력이 BigInt 정확 계산으로 맞게 처리되는가. Number 부동소수 곱셈으로 내림/비교를 하면 감점.
- 단순성 (15): 한 파일, 한 함수 + 작은 도우미(십진 파싱, floorDiv 정도). 0 비율 특수 분기·불필요한 정규화·외부 패키지·쓰지 않는 export 가 없을 것.

## 위험
- Number 로 `total*ratio/sum` 을 계산하면 큰 금액·소수 비율에서 내림과 소수 비교가 틀린다 → BigInt 만 쓴다.
- BigInt `/` 는 0 쪽 절삭 → 음수에서 floor 보정 필수.
- `-0` 이 섞이면 deepStrictEqual 실패.
- `--test-name-pattern` 이 아무것도 못 찾으면 exit 0 → verify 는 `# pass [1-9]` 로 막는다. 테스트 이름 접두 `Cn ` 를 지킬 것. (`C1 ` 처럼 공백까지 포함해야 C1 이 C10 과 겹치지 않음)
- Node 버전에 따라 기본 리포터가 다름 → verify 는 `--test-reporter=tap` 을 명시.

## 열린 질문
- 정수 아닌 비율을 double 의 정확한 이진값으로 볼지, 십진 표기(`String(r)`)로 볼지 — 추천: 십진 표기 — 근거: TASK.md 는 "비율대로" 라고만 하고, 사용자는 0.1 을 1/10 로 의도한다. `[0.1,0.2,0.3]` 이 `[1,2,3]` 과 같은 결과를 내야 직관에 맞고, 정규식 하나로 파싱돼 비트 조작보다 단순하다.
- `-0` 비율 — 추천: 0 과 같게 허용 — 근거: TASK.md 는 "음수"만 거부하고 `-0 < 0` 은 false.
- `total` 이 MAX_SAFE 를 넘는 정수 — 추천: 거부하지 않고 범위 밖 — 근거: TASK.md 는 "최대 MAX_SAFE_INTEGER" 까지만 요구하고 오류 목록에 없다.
- 문자열 `'5'` 같은 숫자 아닌 total — 추천: RangeError — 근거: TASK.md "total 이 정수가 아님", `Number.isInteger('5')` 는 false.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- 비율은 `String(r)` 십진 표기 값으로 정확히 계산한다.
- `-0` 비율은 0 으로 허용한다.
- `|total| > MAX_SAFE_INTEGER` 는 다루지 않는다 (테스트 없음).
- 숫자가 아닌 `total` 은 RangeError.
- 검증 순서: total → 빈 배열 → 각 비율 유한성 → 음수 → 합 0. (여러 오류가 겹칠 때 어느 것이 먼저인지는 모두 RangeError 라 결과에 영향 없음)
