# app/wrap.py 의 wrap(text, width) 를 화면 폭(한글 2칸) 기준 줄 바꿈으로 구현

## 목표
`wrap(text, width) -> list[str]` 를 표준 라이브러리만으로 구현한다. 글자 폭은 `unicodedata.east_asian_width(c) in ("W", "F")` 면 2, 나머지는 1. 공백에서 앞에서부터 줄을 채우고(greedy), 긴 단어는 글자 단위로 자르며, `\n` 은 강제 줄바꿈이다.

## 범위 밖
- `text` 가 str 이 아닐 때의 처리
- 스페이스·탭 외 공백(`\r`, `\u3000`, `\v` 등)을 구분자로 다루기 — 일반 글자로 취급
- 결합 문자·이모지·제어 문자의 실제 화면 폭 보정 (규칙대로 W/F 외에는 1)
- 하이픈 넣기, textwrap 옵션 흉내, 분할 위치 최적화
- `app/wrap.py` 외 소스 파일 수정

## 바꿀 파일
- `app/wrap.py` — 스텁을 구현으로 교체
- `tests/test_wrap.py` — 새로. unittest, 수용 기준마다 테스트 메서드(이름에 기준 번호 권장: `test_c1_...`)

## 수용 기준
각 기준의 확인 명령은 `.harness/spec.json` 의 `verify` (전부 `node .claude/hooks/lib/spec.js verify` 로 실행).

1. C1 폭 계산 — W/F 는 2, 나머지(A 포함)는 1. `wrap("가나다라",4)==["가나","다라"]`, `wrap("ａｂ",2)==["ａ","ｂ"]`, `wrap("αβγ",3)==["αβγ"]`
2. C2 스페이스·탭에서 나누고 greedy 로 채움, 어떤 줄도 폭 > width 아님, 글자 손실 없음. `wrap("aa bb cc",5)==["aa bb","cc"]`, 탭도 같음, `wrap("가 나 다",5)==["가 나","다"]`, 여러 입력·width 2..12 속성 검사
3. C3 공백 정규화 — `wrap("  a   b\t\t c  ",20)==["a b c"]`
4. C4 긴 단어 글자 단위 분할 — `wrap("abcdefghij",4)==["abcd","efgh","ij"]`, `wrap("가나다라마",4)==["가나","다라","마"]`
5. C5 폭 2 글자 넘김 — `wrap("abc가나",4)==["abc","가나"]`, `wrap("a가나다",4)==["a가","나다"]`, `wrap("가나다",3)==["가","나","다"]`, `wrap("a가",2)==["a","가"]`
6. C6 나머지 뒤 이어쓰기 — `wrap("abcdefg hi",5)==["abcde","fg hi"]`, 자리 없으면 `wrap("abcdefg hij",5)==["abcde","fg","hij"]`, `wrap("가나다 a",4)==["가나","다 a"]`
7. C7 (가정) 긴 단어는 새 줄에서 시작 — `wrap("ab cdefghij",5)==["ab","cdefg","hij"]`, `wrap("a 가나다",4)==["a","가나","다"]`
8. C8 `\n` 강제 줄바꿈 — `wrap("aa bb cc\ndd",5)==["aa bb","cc","dd"]`
9. C9 빈 문단 — `"a\n\nb"`, `"a\n   \nb"`, `"a\n \t\nb"` → `["a","","b"]`; `"a\n\n\nb"` → `["a","","","b"]`; `"   "` → `[""]`; `"\n"` → `["",""]`; `"a\n"` → `["a",""]`
10. C10 빈 문자열 → `[]`
11. C11 `width` 가 1, 0, 음수, True, False, 2.0, 10.5, "10", None 이면 ValueError. `wrap("",1)` 도 ValueError (width 검사가 먼저)
12. C12 경계 — width=2 허용 `wrap("ab cd",2)==["ab","cd"]`, 큰 width `wrap("a b  가나",10**9)==["a b 가나"]`
13. C13 예시 — `wrap("안녕하세요 world",10)==["안녕하세요","world"]`
14. C14 `app/wrap.py` 는 표준 라이브러리만 import (ast + `sys.stdlib_module_names`)
15. C15 `tests/test_wrap.py` 존재, `def test_` 12개 이상, `python3 -m unittest discover -s tests -t .` 통과

## 채점 기준 풀이
- 요구 충족: C1–C13 의 동작이 모두 맞고, `tests/test_wrap.py` 에 TASK.md 규칙(폭 계산, 공백 분할, 공백 정규화, 긴 단어 분할, 폭 2 넘김, 나머지 이어쓰기, `\n`, 빈 문단, 빈 문자열, ValueError, 예시)마다 해당 테스트가 있다(C15).
- 경계 처리: width=2 최소값, 큰 width, 음수·0·1·bool·float·str·None width, 빈 문자열, 공백뿐인 text, 앞뒤 `\n`, 폭 2 글자가 1칸 남은 자리에 걸리는 경우를 테스트가 다룬다.
- 단순성: `app/wrap.py` 한 파일, `unicodedata` 외 import 없음, 쓰지 않는 옵션·클래스·헬퍼 없음. 폭 함수 + 문단 루프 + 줄 채우기 정도로 짧게.

## 위험
- C7·C9·C11 의 일부는 TASK.md 에 명시가 없는 해석이다(아래 가정). 평가 시 이 해석을 기준으로 한다.
- `bool` 은 `int` 의 하위 클래스라 `isinstance(width, int)` 만으로는 통과된다 — bool 을 따로 막아야 한다.
- 폭 2 글자 넘김 로직에서 width=2 일 때 빈 줄(`""`)이 나오지 않도록 주의 (`wrap("a가",2)==["a","가"]`).
- C14 는 Python 3.10 이상 필요.

## 열린 질문
- 긴 단어가 앞 줄의 남은 칸을 채우고 시작하나, 새 줄에서 시작하나? — 추천: 새 줄에서 시작 — 근거: TASK.md 는 "자른 나머지 **뒤에** 다음 단어를 이어 쓴다"만 말하고 앞쪽 이어쓰기는 말하지 않는다. 비대칭을 그대로 따른다.
- 연속 `\n` 이 빈 줄 하나로 합쳐지나, 빈 문단마다 하나인가? 끝 `\n` 은? — 추천: `text.split("\n")` 의 각 조각이 문단, 빈(공백뿐) 조각마다 `""` 하나. `"a\n"` → `["a",""]` — 근거: "빈 문단은 빈 문자열 줄 하나"는 문단 단위 규칙이고, 합친다는 말이 없다. 규칙 하나로 모든 경우가 정해진다.
- 빈 text 에 잘못된 width 가 오면? — 추천: ValueError — 근거: TASK.md 의 width 규칙에 예외 조건이 없다. 인자 검사를 먼저 하는 것이 일반적.
- 정수가 아닌 width(예: "10", None)에 TypeError 가 아닌 ValueError? — 추천: ValueError — 근거: TASK.md "정수가 아니면 ValueError" 문장 그대로.

## 가정 (오케스트레이터가 추천안으로 정한 것)
- 긴 단어(폭 > width)는 현재 줄에 내용이 있으면 그 줄을 먼저 끝내고 새 줄에서 자르기 시작한다 (C7).
- 문단 = `text.split("\n")` 조각. 공백뿐이거나 빈 조각은 `""` 한 줄. 끝·처음 `\n` 도 빈 문단을 만든다 (C9). 단, `text == ""` 는 `[]` (C10).
- width 검사(정수·bool 아님·>= 2)를 text 처리보다 먼저 하고, 실패는 모두 ValueError (C11).
- 구분 공백은 스페이스와 탭만. 그 밖의 문자는 단어의 일부로 폭 규칙대로 센다.
