# 실제 실행 기록: py-duration

[bench/results/py-duration-harness-3](../bench/results/py-duration-harness-3) 의 파일을 그대로 옮겼다. 손으로 고친 곳은 없다 (길면 앞부분만).

- 결과: 숨긴 테스트 9/9, 357초, 평가 2회, 에이전트가 쓴 테스트 23개
- 평가 흐름: eval-1 불합격 5.6점 → eval-2 합격 8.75점

## 0. 요청 (TASK.md)

<details><summary>펼치기</summary>

# 기간 문자열

`app/duration.py` 에 `parse(text) -> int` (초)와 `format(seconds) -> str` 을 구현한다. 표준 라이브러리만 쓴다.

## parse
- 짧은 형식: `h`, `m`, `s` 단위를 **h → m → s 순서**로 각각 최대 한 번. 예) `"1h30m"`, `"90s"`, `"2h"`, `"1h5s"`, `"1h 30m"` (단위 사이 공백 허용), 대소문자 무관
- ISO 8601 형식: `PT` 뒤에 `H`, `M`, `S` (같은 순서 규칙). 예) `"PT1H30M"`, `"pt45s"`
- 숫자는 소수 가능(`"1.5h"` → 5400). 계산 결과가 정수 초가 아니면 `ValueError` (`"0.5s"`)
- 앞뒤 공백은 무시
- `ValueError`: 빈 문자열, 숫자 없는 단위(`"h"`), 모르는 단위, 단위 반복(`"1h2h"`), 순서 어김(`"30m1h"`), 음수, 단위 없는 숫자(`"90"`), `PT` 만 있음, 문자열이 아님

## format
- 정수 초를 가장 짧은 짧은 형식으로: `5400` → `"1h30m"`, `45` → `"45s"`, `3605` → `"1h5s"`, `0` → `"0s"`
- 음수나 정수가 아닌 값(`bool` 포함)은 `ValueError`

`parse(format(n)) == n` 이 항상 성립해야 한다.

테스트는 `tests/` 에 `unittest` 로 쓴다. `python3 -m unittest discover -s tests -t .` 로 돈다.

</details>

## 1. 계획: spec.json (기준마다 확인 명령)

크기: `full`, 기준 23개

| id | 기준 | 확인 명령 |
|---|---|---|
| C1 | 짧은 형식 h→m→s 를 각각 최대 한 번 받아 정수(int) 초를 돌려준다: 1h30m=5400, 90s=90, 2h=7200, 1h5s=3605, 45m=2700, 1h30m15s=5415, 1m5s=65 | `python3 -c 'from app.duration import parse …` |
| C2 | 짧은 형식에서 단위 사이 공백을 허용한다: '1h 30m'=5400, '1h 30m 15s'=5415, '1h  5s'=3605 | `python3 -c 'from app.duration import parse …` |
| C3 | 짧은 형식은 대소문자 무관: 1H30M=5400, 90S=90, 1h30M=5400 | `python3 -c 'from app.duration import parse …` |
| C4 | ISO 8601 PT 형식(대소문자 무관, H→M→S 순서): PT1H30M=5400, pt45s=45, PT2H=7200, PT1H5S=3605, Pt1h30m=5400, PT1H30M15S=5415 | `python3 -c 'from app.duration import parse …` |
| C5 | 소수 숫자를 받고 부동소수 오차 없이 계산한다: 1.5h=5400, 0.1h=360, 1.1h=3960, 2.5m=150, PT1.5H=5400, 0.01m0.4s=1 (합계가 정수면 통과) | `python3 -c 'from app.duration import parse …` |
| C6 | 계산 결과가 정수 초가 아니면 ValueError: '0.5s', 'PT0.5S', '0.1s', '1.5m0.5s', '0.001h' | `python3 -c 'from app.duration import parse …` |
| C7 | 앞뒤 공백을 무시한다: '  1h30m  '=5400, '\t90s\n'=90, ' PT1H '=3600 | `python3 -c 'from app.duration import parse …` |
| C8 | 0 값은 0 을 돌려준다: 0s=0, PT0S=0, 0h0m0s=0 | `python3 -c 'from app.duration import parse …` |
| C9 | 빈 문자열과 공백뿐인 문자열은 ValueError: '', '   ', '\t\n' | `python3 -c 'from app.duration import parse …` |
| C10 | 숫자 없는 단위는 ValueError: 'h', 's', '1hm', 'PTH', 'm30s', '.h' | `python3 -c 'from app.duration import parse …` |
| C11 | 모르는 단위는 ValueError: '1d', '10x', '1w', 'PT1D', 'P1D', '1h30x' | `python3 -c 'from app.duration import parse …` |
| C12 | 단위 반복은 ValueError: '1h2h', '1m1m', '1s1s', '1h 2h', 'PT1H2H' | `python3 -c 'from app.duration import parse …` |
| C13 | 순서 어김은 ValueError: '30m1h', '5s1m', '1s1h', '30m 1h', 'PT30M1H', 'PT5S1M' | `python3 -c 'from app.duration import parse …` |
| C14 | 음수는 ValueError: '-1h', '-90s', '1h-30m', 'PT-1H', '-PT1H' | `python3 -c 'from app.duration import parse …` |
| C15 | 단위 없는 숫자는 ValueError: '90', '1.5', '1h30', 'PT90', 'PT1H30' | `python3 -c 'from app.duration import parse …` |
| C16 | PT 만 있으면 ValueError: 'PT', 'pt', ' PT ' | `python3 -c 'from app.duration import parse …` |
| C17 | 문자열이 아니면 TypeError 가 아니라 ValueError: None, 90, 1.5, b'1h', ['1h'], True | `python3 -c 'from app.duration import parse …` |
| C18 | format 은 0 인 단위를 빼고 가장 짧은 짧은 형식 str 을 돌려준다: 5400='1h30m', 45='45s', 3605='1h5s', 0='0s', 3600='1h', 60='1m', 7261='2h1m1s', 86400='24h' | `python3 -c 'from app.duration import format …` |
| C19 | format 은 큰 값도 시간 단위로만 올린다(일 단위 없음): 10**12='277777777h46m40s' | `python3 -c 'from app.duration import format …` |
| C20 | format 은 음수나 정수가 아닌 값(bool 포함)에 ValueError: -1, -3600, 1.5, 5400.0, True, False, '5400', None | `python3 -c 'from app.duration import format …` |
| C21 | parse(format(n)) == n 이 0..199999 와 큰 값(10**12, 10**18+7, 2**63)에서 성립하고, format 결과는 ^([1-9]\d*h)?([1-9]\d*m)?([1-9]\d*s)?$ (분·초 < 60) 이거나 '0s' 이다 | `python3 -c 'import re …` |
| C22 | app/duration.py 는 표준 라이브러리 모듈만 import 한다 | `python3 -c 'import ast, sys …` |
| C23 | tests/test_duration.py 가 unittest 로 있고 python3 -m unittest discover -s tests -t . 가 통과한다 | `test -f tests/test_duration.py && python3 -m unittest discov…` |

<details><summary>spec.json 원문</summary>

```json
{
  "title": "app/duration.py 에 기간 문자열 parse(text)->int 초, format(seconds)->str 구현 (표준 라이브러리만)",
  "size": "full",
  "criteria": [
    {
      "id": "C1",
      "text": "짧은 형식 h→m→s 를 각각 최대 한 번 받아 정수(int) 초를 돌려준다: 1h30m=5400, 90s=90, 2h=7200, 1h5s=3605, 45m=2700, 1h30m15s=5415, 1m5s=65",
      "verify": "python3 -c 'from app.duration import parse\nfor s, n in [(\"1h30m\", 5400), (\"90s\", 90), (\"2h\", 7200), (\"1h5s\", 3605), (\"45m\", 2700), (\"1h30m15s\", 5415), (\"1m5s\", 65)]:\n    r = parse(s)\n    assert type(r) is int and r == n, (s, r)'"
    },
    {
      "id": "C2",
      "text": "짧은 형식에서 단위 사이 공백을 허용한다: '1h 30m'=5400, '1h 30m 15s'=5415, '1h  5s'=3605",
      "verify": "python3 -c 'from app.duration import parse\nfor s, n in [(\"1h 30m\", 5400), (\"1h 30m 15s\", 5415), (\"1h  5s\", 3605)]:\n    r = parse(s)\n    assert type(r) is int and r == n, (s, r)'"
    },
    {
      "id": "C3",
      "text": "짧은 형식은 대소문자 무관: 1H30M=5400, 90S=90, 1h30M=5400",
      "verify": "python3 -c 'from app.duration import parse\nfor s, n in [(\"1H30M\", 5400), (\"90S\", 90), (\"1h30M\", 5400)]:\n    r = parse(s)\n    assert type(r) is int and r == n, (s, r)'"
    },
    {
      "id": "C4",
      "text": "ISO 8601 PT 형식(대소문자 무관, H→M→S 순서): PT1H30M=5400, pt45s=45, PT2H=7200, PT1H5S=3605, Pt1h30m=5400, PT1H30M15S=5415",
      "verify": "python3 -c 'from app.duration import parse\nfor s, n in [(\"PT1H30M\", 5400), (\"pt45s\", 45), (\"PT2H\", 7200), (\"PT1H5S\", 3605), (\"Pt1h30m\", 5400), (\"PT1H30M15S\", 5415)]:\n    r = parse(s)\n    assert type(r) is int and r == n, (s, r)'"
    },
    {
      "id": "C5",
      "text": "소수 숫자를 받고 부동소수 오차 없이 계산한다: 1.5h=5400, 0.1h=360, 1.1h=3960, 2.5m=150, PT1.5H=5400, 0.01m0.4s=1 (합계가 정수면 통과)",
      "verify": "python3 -c 'from app.duration import parse\nfor s, n in [(\"1.5h\", 5400), (\"0.1h\", 360), (\"1.1h\", 3960), (\"2.5m\", 150), (\"PT1.5H\", 5400), (\"0.01m0.4s\", 1)]:\n    r = parse(s)\n    assert type(r) is int and r == n, (s, r)'"
    },
    {
      "id": "C6",
      "text": "계산 결과가 정수 초가 아니면 ValueError: '0.5s', 'PT0.5S', '0.1s', '1.5m0.5s', '0.001h'",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [\"0.5s\", \"PT0.5S\", \"0.1s\", \"1.5m0.5s\", \"0.001h\"]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C7",
      "text": "앞뒤 공백을 무시한다: '  1h30m  '=5400, '\\t90s\\n'=90, ' PT1H '=3600",
      "verify": "python3 -c 'from app.duration import parse\nfor s, n in [(\"  1h30m  \", 5400), (\"\\t90s\\n\", 90), (\" PT1H \", 3600)]:\n    r = parse(s)\n    assert type(r) is int and r == n, (s, r)'"
    },
    {
      "id": "C8",
      "text": "0 값은 0 을 돌려준다: 0s=0, PT0S=0, 0h0m0s=0",
      "verify": "python3 -c 'from app.duration import parse\nfor s, n in [(\"0s\", 0), (\"PT0S\", 0), (\"0h0m0s\", 0)]:\n    r = parse(s)\n    assert type(r) is int and r == n, (s, r)'"
    },
    {
      "id": "C9",
      "text": "빈 문자열과 공백뿐인 문자열은 ValueError: '', '   ', '\\t\\n'",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [\"\", \"   \", \"\\t\\n\"]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C10",
      "text": "숫자 없는 단위는 ValueError: 'h', 's', '1hm', 'PTH', 'm30s', '.h'",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [\"h\", \"s\", \"1hm\", \"PTH\", \"m30s\", \".h\"]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C11",
      "text": "모르는 단위는 ValueError: '1d', '10x', '1w', 'PT1D', 'P1D', '1h30x'",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [\"1d\", \"10x\", \"1w\", \"PT1D\", \"P1D\", \"1h30x\"]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C12",
      "text": "단위 반복은 ValueError: '1h2h', '1m1m', '1s1s', '1h 2h', 'PT1H2H'",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [\"1h2h\", \"1m1m\", \"1s1s\", \"1h 2h\", \"PT1H2H\"]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C13",
      "text": "순서 어김은 ValueError: '30m1h', '5s1m', '1s1h', '30m 1h', 'PT30M1H', 'PT5S1M'",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [\"30m1h\", \"5s1m\", \"1s1h\", \"30m 1h\", \"PT30M1H\", \"PT5S1M\"]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C14",
      "text": "음수는 ValueError: '-1h', '-90s', '1h-30m', 'PT-1H', '-PT1H'",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [\"-1h\", \"-90s\", \"1h-30m\", \"PT-1H\", \"-PT1H\"]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C15",
      "text": "단위 없는 숫자는 ValueError: '90', '1.5', '1h30', 'PT90', 'PT1H30'",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [\"90\", \"1.5\", \"1h30\", \"PT90\", \"PT1H30\"]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C16",
      "text": "PT 만 있으면 ValueError: 'PT', 'pt', ' PT '",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [\"PT\", \"pt\", \" PT \"]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C17",
      "text": "문자열이 아니면 TypeError 가 아니라 ValueError: None, 90, 1.5, b'1h', ['1h'], True",
      "verify": "python3 -c 'from app.duration import parse\nfor s in [None, 90, 1.5, b\"1h\", [\"1h\"], True]:\n    try: parse(s)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (s,))'"
    },
    {
      "id": "C18",
      "text": "format 은 0 인 단위를 빼고 가장 짧은 짧은 형식 str 을 돌려준다: 5400='1h30m', 45='45s', 3605='1h5s', 0='0s', 3600='1h', 60='1m', 7261='2h1m1s', 86400='24h'",
      "verify": "python3 -c 'from app.duration import format\nfor n, s in [(5400, \"1h30m\"), (45, \"45s\"), (3605, \"1h5s\"), (0, \"0s\"), (3600, \"1h\"), (60, \"1m\"), (7261, \"2h1m1s\"), (86400, \"24h\")]:\n    r = format(n)\n    assert type(r) is str and r == s, (n, r)'"
    },
    {
      "id": "C19",
      "text": "format 은 큰 값도 시간 단위로만 올린다(일 단위 없음): 10**12='277777777h46m40s'",
      "verify": "python3 -c 'from app.duration import format\nr = format(10**12)\nassert r == \"277777777h46m40s\", r'"
    },
    {
      "id": "C20",
      "text": "format 은 음수나 정수가 아닌 값(bool 포함)에 ValueError: -1, -3600, 1.5, 5400.0, True, False, '5400', None",
      "verify": "python3 -c 'from app.duration import format\nfor v in [-1, -3600, 1.5, 5400.0, True, False, \"5400\", None]:\n    try: format(v)\n    except ValueError: continue\n    raise SystemExit(\"no ValueError: %r\" % (v,))'"
    },
    {
      "id": "C21",
      "text": "parse(format(n)) == n 이 0..199999 와 큰 값(10**12, 10**18+7, 2**63)에서 성립하고, format 결과는 ^([1-9]\\d*h)?([1-9]\\d*m)?([1-9]\\d*s)?$ (분·초 < 60) 이거나 '0s' 이다",
      "verify": "python3 -c 'import re\nfrom app.duration import parse, format\npat = re.compile(r\"([1-9][0-9]*h)?([1-9]?[0-9]*m)?([1-9]?[0-9]*s)?\")\nfor n in list(range(200000)) + [10**12, 10**18 + 7, 2**63]:\n    s = format(n)\n    assert parse(s) == n, (n, s)\n    if n == 0:\n        assert s == \"0s\", s\n        continue\n    m = re.fullmatch(r\"(?:([1-9][0-9]*)h)?(?:([1-9][0-9]*)m)?(?:([1-9][0-9]*)s)?\", s)\n    assert m and s, (n, s)\n    assert int(m.group(2) or 0) < 60 and int(m.group(3) or 0) < 60, (n, s)'"
    },
    {
      "id": "C22",
      "text": "app/duration.py 는 표준 라이브러리 모듈만 import 한다",
      "verify": "python3 -c 'import ast, sys\nt = ast.parse(open(\"app/duration.py\").read())\nmods = {a.name.split(\".\")[0] for n in ast.walk(t) if isinstance(n, ast.Import) for a in n.names}\nmods |= {n.module.split(\".\")[0] for n in ast.walk(t) if isinstance(n, ast.ImportFrom) and n.level == 0 and n.module}\nbad = mods - set(sys.stdlib_module_names)\nassert not bad, bad'"
    },
    {
      "id": "C23",
      "text": "tests/test_duration.py 가 unittest 로 있고 python3 -m unittest discover -s tests -t . 가 통과한다",
      "verify": "test -f tests/test_duration.py && python3 -m unittest discover -s tests -t ."
    }
  ],
  "outOfScope": [
    "일(d)·주(w) 단위, ISO 의 P..D 날짜부",
    "PT 형식 안의 공백 허용",
    "parse/format 외 공개 함수, 다른 모듈 변경",
    "외부 패키지, 로케일 처리"
  ],
  "risks": [
    "float 계산 시 0.1h 가 360.00000000000006 이 되어 C5 실패 — decimal.Decimal 또는 fractions.Fraction 으로 계산",
    "bool 은 int 의 하위형이라 isinstance(x, int) 만으로는 True 가 통과함 — C17·C20",
    "\\d 는 유니코드 숫자도 받으므로 [0-9] 를 쓴다",
    "C22 는 sys.stdlib_module_names (Python 3.10+) 에 의존"
  ],
  "questions": [
    "숫자와 단위 사이 공백('1 h') — ValueError 추천 — TASK 는 '단위 사이' 공백만 허용",
    "PT 형식 안 공백('PT1H 30M') — ValueError 추천 — 단위 사이 공백 허용은 짧은 형식 예시에만 있음",
    "정수 판정은 단위별이 아니라 합계 기준 — 합계 추천 — TASK '계산 결과가 정수 초가 아니면'",
    "'+1h', '1e3s', '.5h', '1.h' 같은 숫자 표기 — '.5h'/'1.h'/'+1h'/'1e3s' 모두 ValueError 추천(숫자는 [0-9]+(\\.[0-9]+)?) — 근거 없음, 가장 좁은 해석. 수용 기준에는 넣지 않음",
    "format 의 '가장 짧은' 정의 — h=n//3600, m, s 중 0 인 단위 생략, 시간은 일로 올리지 않음 — TASK 예시 3605→'1h5s', 짧은 형식에 d 단위 없음"
  ]
}
```

</details>

## 2. 테스트: RED 기록 (구현 전, 실패 확인)

테스트 파일: `tests/__pycache__/__init__.cpython-314.pyc`, `tests/__pycache__/test_duration.cpython-314.pyc`, `tests/test_duration.py` · exit 1

```
======================================================================
ERROR: test_assumptions_invalid_forms (tests.test_duration.TestParse.test_assumptions_invalid_forms) (s='١h')
----------------------------------------------------------------------
Traceback (most recent call last):
  File "<tmp>/tmp.zOp5aAEAdj/py-duration/tests/test_duration.py", line 24, in bad
    parse(s)
    ~~~~~^^^
  File "<tmp>/tmp.zOp5aAEAdj/py-duration/app/duration.py", line 2, in parse
    raise NotImplementedError
NotImplementedError

----------------------------------------------------------------------
Ran 23 tests in 0.014s

FAILED (errors=106)
```

## 3. 평가

### eval-1.md

```
판정: 불합격
가중 점수: 5.6 / 10 (합격선 7.5)

요구 충족 5 · 경계 처리 5 · 단순성 9. 수용 기준 23/23 통과.
원인: Decimal 기본 정밀도 28자리 → 큰 값에서 왕복 규칙과 "정수 초 아니면 ValueError" 가 깨짐.
재현: parse(format(10**30+1)) != 10**30+1; parse("1"*30+"s") 오차; parse("1000000000000000000000000000.5s") 가 ValueError 아님.

## 고칠 것
1. `app/duration.py:2,16-18`: Decimal 계산이 28자리에서 반올림됩니다. `fractions.Fraction(g)` 로 바꾸면 소수 문자열을 정확히 계산합니다. 정수 판정은 `total.denominator != 1`, 반환은 `int(total)`. 아래가 성립해야 합니다.
   - `parse("1"*30+"s") == int("1"*30)`
   - `parse("1000000000000000000000000000.5s")` 가 ValueError
2. `tests/test_duration.py:105`: 왕복 테스트에 `10**30+1`, `2**127` 추가, 30자리 정수 초와 28자리 넘는 `.5s` 단언 추가.

## 규칙 후보
- "정밀한 소수 계산에 `decimal.Decimal` 기본 컨텍스트(28자리)를 쓰지 않는다 — `fractions.Fraction` 이나 int 를 쓰고, '항상 성립' 요구는 `2**63` 보다 큰 값(예: `10**30+1`, `2**127`)으로도 테스트한다."
```

### eval-2.md

```
판정: 합격
가중 점수: 8.75 / 10 (합격선 7.5)
요구 충족 9 · 경계 처리 8 · 단순성 9. 수용 기준 23/23 통과. build/test/verify 통과.
1회차 결함(Decimal 28자리) 해결 확인: parse("1"*30+"s") 정확, 28자리 넘는 ".5s" ValueError, 왕복 10**30+1·2**127·10**100+59 성립.

## 고칠 것
1. (합격 차단 아님) tests/test_duration.py:108 왕복 목록에 10**30+1, 2**127 및 큰 값 단언 추가 — RED 이후 테스트 잠김으로 이번엔 못 함. 다음 작업에서 test-writer 단계로.

## 규칙 후보
- "정밀한 소수 계산에 `decimal.Decimal` 기본 컨텍스트(28자리)를 쓰지 않는다 — `fractions.Fraction` 이나 int 를 쓰고, '항상 성립' 요구는 `2**63` 보다 큰 값(예: `10**30+1`, `2**127`)으로도 테스트한다."
```

