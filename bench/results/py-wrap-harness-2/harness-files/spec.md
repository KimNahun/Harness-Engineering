# app/wrap.py 의 wrap(text, width) 를 화면 폭(동아시아 W/F=2) 기준 줄 바꿈으로 구현

## 목표
`app/wrap.py` 의 스텁 `wrap(text, width) -> list[str]` 를 TASK.md 규칙대로 구현한다. 표준 라이브러리(`unicodedata` 등)만 쓴다.
TDD: test-writer 가 `tests/test_wrap.py` 를 먼저 쓰고(RED), generator 가 `app/wrap.py` 만 고친다.

## 범위 밖
- text 가 str 이 아닐 때의 검사·예외 (TASK.md 에 없음)
- `\r`, `\r\n` 등 `\n` 외 줄바꿈 문자 처리
- 결합문자·ZWJ·이모지 시퀀스의 실제 표시 폭 계산
- 하이픈 삽입, textwrap 호환 옵션, CLI, 다른 모듈 수정

## 바꿀 파일
- `tests/test_wrap.py` — 새로. `unittest`. 기준마다 테스트 메서드 하나(여러 입력은 `subTest`).
- `app/wrap.py` — 스텁을 구현으로 교체. 공개 함수는 `wrap` 하나. 보조 함수는 필요하면 같은 파일에 `_` 접두.

### 테스트 이름 규칙 (verify 가 이 이름에 의존)
모듈 `tests.test_wrap`, 클래스 `TestWrap(unittest.TestCase)`, 메서드 이름은 아래와 정확히 같아야 한다.

| 기준 | 메서드 |
|---|---|
| C1 | `test_c1_char_width` |
| C2 | `test_c2_split_on_space_within_width` |
| C3 | `test_c3_tab_is_separator` |
| C4 | `test_c4_collapse_spaces` |
| C5 | `test_c5_strip_line_edges` |
| C6 | `test_c6_break_long_word` |
| C7 | `test_c7_wide_char_moves_to_next_line` |
| C8 | `test_c8_continue_after_long_word_tail` |
| C9 | `test_c9_newline_forces_break` |
| C10 | `test_c10_empty_paragraph` |
| C11 | `test_c11_empty_text` |
| C12 | `test_c12_width_too_small` |
| C13 | `test_c13_width_not_int` |
| C14 | `test_c14_large_width` |

verify 는 `python3 -m unittest tests.test_wrap.TestWrap.<메서드>` 형식. 이름이 없으면 AttributeError 로 실패하므로 "테스트가 0개라서 통과"가 생기지 않는다.
테스트에서 폭을 재야 하면(C2·C5 성질 검사) 테스트 파일 안에 폭 계산 보조 함수를 따로 둔다(구현을 import 해서 쓰지 않는다).

## 수용 기준
1. C1 글자 폭: W/F=2, 나머지 1(결합문자도 1) — `wrap('가나다',6)==['가나다']`, `wrap('가나다',5)==['가나','다']`, `wrap('ＡＢＣ',4)==['ＡＢ','Ｃ']`, `wrap('ｱｲｳ',3)==['ｱｲｳ']`(H=1), `wrap('ééé',3)==['ééé']`(A=1), `wrap('e\u0301x',2)==['e\u0301','x']` — `test_c1_char_width`
2. C2 스페이스에서 나누고 줄 폭 <= width — `wrap('안녕하세요 world',10)==['안녕하세요','world']`, `wrap('aa bb cc',5)==['aa bb','cc']`, `wrap('aaa bb',6)==['aaa bb']`, 그리고 고정 입력 목록(한글·영문·긴 단어 섞인 5개 이상 × width 2~12) 전부에서 모든 줄 폭 <= width — `test_c2_split_on_space_within_width`
3. C3 탭도 구분자, 그 외 공백은 단어 일부 — `wrap('aa\tbb',10)==['aa bb']`, `wrap('aa\tbb',3)==['aa','bb']`, `wrap('가\u3000나',10)==['가\u3000나']`, `wrap('a\u00a0b',10)==['a\u00a0b']` — `test_c3_tab_is_separator`
4. C4 연속 공백 축약 — `wrap('a   \t  b',10)==['a b']` — `test_c4_collapse_spaces`
5. C5 줄 앞뒤 공백 제거 — `wrap('  a b  ',10)==['a b']`, `wrap('\t a \t',10)==['a']`, `wrap('aa   bb',3)==['aa','bb']`, C2 의 고정 입력 결과 어느 줄도 `' '`/`'\t'` 로 시작·끝나지 않음 — `test_c5_strip_line_edges`
6. C6 긴 단어 글자 단위 분할 — `wrap('abcdefg',3)==['abc','def','g']`, `wrap('가나다라',4)==['가나','다라']`, `wrap('ab abcdefg',4)==['ab','abcd','efg']` — `test_c6_break_long_word`
7. C7 폭 2 글자는 1 칸 남으면 다음 줄 — `wrap('a가나',4)==['a가','나']`, `wrap('가나다',3)==['가','나','다']`, `wrap('가a나',2)==['가','a','나']` — `test_c7_wide_char_moves_to_next_line`
8. C8 잘린 나머지 뒤에 다음 단어 잇기 — `wrap('abcdefg hi',5)==['abcde','fg hi']`, `wrap('abcdefg xy',5)==['abcde','fg xy']`, `wrap('abcdefg hijk',5)==['abcde','fg','hijk']` — `test_c8_continue_after_long_word_tail`
9. C9 `\n` 강제 줄바꿈, 문단별 독립 — `wrap('ab\ncd',10)==['ab','cd']`, `wrap('aa bb\ncc',10)==['aa bb','cc']`, `wrap('aa bb cc\ndd',5)==['aa bb','cc','dd']` — `test_c9_newline_forces_break`
10. C10 빈 문단은 `''` 하나 — `wrap('a\n\nb',10)==['a','','b']`, `wrap('a\n \t \nb',10)==['a','','b']`, `wrap('a\n\n\nb',10)==['a','','','b']`, `wrap('a\n',10)==['a','']`, `wrap('\n',10)==['','']`, `wrap('   ',10)==['']` — `test_c10_empty_paragraph`
11. C11 빈 text → `[]` — `wrap('',10)==[]`, `wrap('',2)==[]` — `test_c11_empty_text`
12. C12 width < 2 → ValueError — 1, 0, -1, -100 각각; `wrap('',0)` 도 ValueError; width 2 정상 `wrap('ab cd',2)==['ab','cd']` — `test_c12_width_too_small`
13. C13 정수 아님(bool 포함) → ValueError — 2.0, 3.5, '5', None, True, False 각각 — `test_c13_width_not_int`
14. C14 큰 width — `wrap('a b c',10**9)==['a b c']`, `wrap('가 '*1000,10**6)==[' '.join(['가']*1000)]` — `test_c14_large_width`
15. C15 표준 라이브러리만 import + 빌드·전체 테스트 통과 — spec.json 의 ast 검사 명령 && `python3 -m compileall -q app` && `python3 -m unittest discover -s tests -t .`

## 채점 기준 풀이
- 요구 충족 (60, critical): TASK.md 의 7개 규칙(폭 계산, 공백 분할·폭 제한, 축약·앞뒤 제거, 긴 단어 분할·폭 2 넘김, 나머지 잇기, `\n`·빈 문단, 빈 text, width 검사)과 예시가 C1~C13 테스트로 모두 확인되고 통과하는가. `node $H/spec.js verify` 가 15/15 여야 한다.
- 경계 처리 (25): 빈 text(C11), 공백뿐 text·빈 문단(C10), width 최소값 2 와 1·0·음수(C12), 비정수·bool·None·문자열(C13), 큰 width(C14), 딱 맞는 폭(C2·C8), 폭 2 글자 1 칸 남음(C7)이 테스트로 있는가.
- 단순성 (15): `app/wrap.py` 에 `wrap` 과 꼭 필요한 보조 함수만 있는가. 쓰지 않는 인자·분기·옵션, `textwrap` 래핑, 외부 패키지가 없는가. 테스트는 기준별 메서드 하나에 subTest 로 묶였는가.

## 위험
- C1(결합문자), C6(긴 단어 시작 위치), C10(끝 `\n`, 공백뿐 text) 기대값은 열린 질문 추천안에 기댄다. 추천안이 뒤집히면 테스트와 구현을 같이 고쳐야 한다.
- `bool` 은 `int` 의 하위 클래스라 `isinstance(width, int)` 만으로는 C13 이 실패한다. `type(width) is int` 또는 bool 을 먼저 거르는 처리가 필요.
- 메서드 이름이 표와 다르면 verify 가 실패한다.

## 열린 질문
- Q1 결합문자(예: U+0301)처럼 실제 폭 0 인 글자의 폭 — 추천: 1 로 센다(규칙 그대로) — 근거: TASK.md "글자 폭은 … W 또는 F 면 2, 나머지는 1" 이 예외 없이 "나머지는 1" 이라 함. `unicodedata.combining` 처리는 범위 밖.
- Q2 스페이스·탭 외 공백(U+3000 전각 공백, U+00A0, `\v`, `\f`)도 구분자인가 — 추천: 아니다, 일반 글자로 취급(U+3000 은 F 라 폭 2) — 근거: TASK.md "공백(스페이스·탭)에서 줄을 나눈다" 가 괄호로 두 가지만 명시. 그래서 `str.split()` (인자 없음) 은 쓰면 안 된다.
- Q3 줄 앞뒤 공백 제거·축약의 순서 — 추천: 문단을 `[ \t]+` 로 쪼개 빈 조각을 버리고 단어 목록으로 만든 뒤 `' '` 로 이어 붙임. 축약과 앞뒤 제거가 한 번에 되므로 순서 문제가 없다 — 근거: TASK.md 규칙 2 의 결과(한 칸, 앞뒤 없음)만 같으면 되고, 줄 경계에서 공백을 버리는 것도 같은 규칙으로 설명됨.
- Q4 긴 단어가 앞 단어 뒤 같은 줄 남은 칸부터 잘리기 시작하는가, 새 줄에서 시작하는가 (`wrap('ab abcdefg',4)`) — 추천: 현재 줄이 비어 있지 않으면 줄을 닫고 새 줄에서 시작 → `['ab','abcd','efg']` — 근거: TASK.md 규칙 4 는 "여러 줄로 나눈다"만 말하고, 규칙 5 는 "자른 나머지 뒤"에 잇는 경우만 명시함. 앞쪽 잇기는 언급이 없으므로 더 단순한 쪽을 고름.
- Q5 연속 `\n` 이 여러 개일 때·text 끝 `\n` — 추천: `text.split('\n')` 그대로, 빈 문단마다 `''` 하나 → `'a\n\n\nb'` → `['a','','','b']`, `'a\n'` → `['a','']`, `'\n'` → `['','']` — 근거: TASK.md "`\n` 은 강제 줄바꿈. 빈 문단 … 은 빈 문자열 줄 하나" 를 문단 단위로 읽음. 연속 묶음 전체를 `''` 하나로 줄이라는 말은 없음.
- Q6 공백뿐인 text(`'   '`) — 추천: `['']` (빈 문단 하나) — 근거: TASK.md 에서 `[]` 는 "빈 문자열이면" 에만 해당하고, "공백뿐인 줄" 은 빈 문단이라 명시.
- Q7 `wrap('', 0)` 처럼 width 도 틀리고 text 도 빈 경우 — 추천: ValueError (width 검사를 먼저) — 근거 없음에 가까우나, 잘못된 인자를 조용히 넘기지 않는 쪽이 일반적이라 추천. 이 하나만 근거가 약함.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- Q1~Q7 모두 planner 추천안으로 정함: 결합문자 폭 1 / 스페이스·탭만 구분자 / `[ \t]+` 로 쪼개 단어 목록화 / 긴 단어는 새 줄에서 시작 / `split('\n')` 문단 단위 / 공백뿐인 text → `['']` / width 검사가 빈 text 보다 먼저.
