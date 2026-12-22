# src/csv.js parseCsv(text, options) 구현 (TASK.md CSV 읽기)

## 목표
`parseCsv(text, options = {})` 가 TASK.md 규칙대로 CSV 문자열을 행 배열(문자열 배열의 배열)로, `options.header === true` 면 객체 배열로 돌려준다. 규칙마다 `test/` 의 `node:test` 테스트로 확인한다.

## 범위 밖
- 쉼표 외 구분자, 따옴표 문자 바꾸기 등 새 옵션
- 공백 자르기, 숫자 변환, 주석 줄, 빈 줄 건너뛰기 옵션
- 스트리밍/비동기 API, CSV 쓰기(stringify)
- package.json·harness.json 수정, 외부 패키지 도입

## 바꿀 파일
- `src/csv.js` — 스텁을 실제 파서로 교체. `module.exports = { parseCsv }` 유지. 한 번 훑는 상태 기계(칸 시작 / 따옴표 안 / 따옴표 닫힘 직후 / 일반 칸) 하나면 충분하다. `require` 없음.
- `test/csv.test.js` — 새로. `node:test` + `node:assert/strict`. 아래 수용 기준 C1~C21 마다 최소 한 테스트, 테스트 이름에 기준 id 를 붙인다 (예: `C11 unclosed quote throws SyntaxError`).

## 수용 기준
각 기준의 확인 명령은 `.harness/spec.json` 의 `verify` (src/csv.js 를 직접 부르는 `node -e` 단정문). `node $H/spec.js verify` 로 한꺼번에 돈다.

1. C1 쉼표로 칸, `\n` 으로 행 — `"a,b,c\nd,e,f"` → `[["a","b","c"],["d","e","f"]]`
2. C2 `\r\n` 도 행 구분, `\n` 과 섞여도 됨
3. C3 따옴표 칸 안 쉼표 — `"a,b",c` → `[["a,b","c"]]`
4. C4 따옴표 칸 안 `\n`·`\r\n` 은 값에 그대로 남음
5. C5 `""` → `"`; `""""` → `"`; 칸이 `""` 뿐이면 `''`
6. C6 앞뒤 공백·탭 보존
7. C7 빈 칸은 `''` (앞·중간·끝, 행 시작 쉼표 포함)
8. C8 맨 끝 줄바꿈 하나는 빈 행을 안 만듦. `"a\n\n"` → `[["a"],[""]]`, `"a\n\nb"` → `[["a"],[""],["b"]]`, `"\n"` → `[[""]]`
9. C9 `""` → `[]`, BOM 만 있는 입력도 `[]`
10. C10 맨 앞 BOM 만 제거, 중간 BOM 은 글자. BOM 뒤 따옴표 칸 정상
11. C11 닫히지 않은 따옴표 → `SyntaxError` (`"abc`, 다음 줄까지 열린 채 끝, `"a""`)
12. C12 닫는 따옴표 뒤 쉼표·`\n`·`\r\n`·끝이 아닌 글자 → `SyntaxError` (`"a"b`, `"a" ,b`, `"a"\rb`)
13. C13 따옴표로 시작 안 한 칸의 `"` 는 글자 (`a"b`, `c""d`, `e"`)
14. C14 `header: true` → 첫 행을 키로 한 객체 배열
15. C15 header 모드에서 열 개수가 다른 행(적음·많음·빈 줄) → `RangeError`
16. C16 header 모드에서 header 행만 있거나(끝 줄바꿈 유무 무관) 빈 입력이면 `[]`
17. C17 options 생략·`{}`·`header:false` → 행 배열
18. C18 text 가 문자열이 아니면(`undefined`, `null`, 숫자, 배열, Buffer) `TypeError`
19. C19 header 중복 키는 뒤 열이 이김. `__proto__` 키는 자기 속성이 되고 프로토타입은 `Object.prototype` 그대로
20. C20 header 모드에서도 BOM·`\r\n`·따옴표 키/값 처리
21. C21 20만 행 / 1MB 따옴표 칸을 2초 안에 (문자열 반복 이어붙이기·slice 로 제곱 시간 금지)
22. C22 `test/` 에 `node:test` 테스트가 있고 `npm test` 통과
23. C23 외부 패키지 없음 (package.json 의존성 없음, `src/csv.js` 에 `require(` 없음)

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 9개 규칙·예외(구분자/행구분, 따옴표 안 쉼표·줄바꿈·`""`, 공백 보존·빈 칸, 끝 줄바꿈·빈 입력, BOM, SyntaxError 두 경우, 칸 중간 `"`, header 객체·RangeError)가 C1~C17 로 각각 테스트되고 verify 가 모두 통과하는가. `test/` 테스트가 각 기준을 실제로 단정하는가(이름만 있는 테스트 불가).
- 경계 처리 (25): 빈 입력·BOM 만·`"\n"`·빈 줄, 닫는 따옴표 뒤 공백/단독 `\r`, 문자열 아닌 입력(C18), header 행만/중복 키/`__proto__`(C16, C19), 큰 입력(C21).
- 단순성 (15): 파일 하나, 함수 한두 개, 한 번 훑기. 쓰지 않는 옵션·정규식 다단 처리·클래스 계층 없음. header 변환은 파싱 결과 위에 얹는 짧은 단계.

## 위험
- verify 는 테스트 이름이 아니라 `src/csv.js` 를 직접 불러 확인한다. 테스트 쪽 커버리지는 Evaluator 가 `test/` 를 읽어 C1~C21 대응을 본다.
- `__proto__` 헤더를 `obj[key] = v` 로 넣으면 프로토타입이 바뀐다 → `Object.fromEntries` 등 정의형 대입을 쓸 것 (C19).
- 끝 줄바꿈 제거를 "입력 끝의 `\n` 을 미리 잘라내기"로 하면 따옴표 칸 안의 끝 줄바꿈(`"a\n"` 이 닫히지 않은 경우 등)이나 `"\n"` 해석이 틀어질 수 있다. 파싱 중에 "마지막 행이 줄바꿈 직후 비어 끝남"으로 처리할 것.

## 열린 질문
- text 가 문자열이 아니면? — `TypeError` — JS 관례상 인자 타입 오류는 TypeError, TASK.md 가 SyntaxError/RangeError 를 의미별로 나눠 쓰는 것과 일관.
- header 모드에서 중복 키? — 뒤 열이 이김(오류 아님) — TASK.md 가 header 모드 오류로 열 개수 불일치만 명시. 가장 단순한 구현과 일치.
- header 행만 있을 때? — `[]` — 데이터 행이 0개이므로 객체 0개. 빈 입력도 `[]` (TASK.md "빈 문자열 입력은 `[]`").
- 빈 줄(끝 줄바꿈 하나 외)은? — `['']` 한 칸 행 — TASK.md 가 "맨 끝 줄바꿈 **하나**는 빈 행을 만들지 않는다"고만 말하므로 나머지는 행이 됨. 따라서 `"\n"` → `[[""]]`, header 모드에서 빈 줄은 열 수 불일치로 RangeError.
- 단독 `\r`? — 행 구분 아님. 일반 칸에선 글자, 닫는 따옴표 뒤면 SyntaxError — TASK.md 의 행 구분은 `\n`·`\r\n` 뿐.
- `header` 가 `true` 가 아닌 truthy 값? — `=== true` 일 때만 객체 모드 — TASK.md "`true` 면". 테스트로 강제하지 않음.
- 행마다 열 개수가 달라도(header 아님) 오류? — 오류 없음, 그대로 돌려줌 — TASK.md 가 RangeError 를 header 모드에만 걸어 둠.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- 위 열린 질문 7개는 모두 추천안대로 진행한다. 근거 없는 질문은 없으므로 사용자에게 미리 묻지 않고 결과 보고 때 알린다.
