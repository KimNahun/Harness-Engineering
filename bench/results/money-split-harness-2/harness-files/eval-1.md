판정: 합격
가중 점수: 8.6 / 10 (합격선 7.5)

## 명령 결과
$ build (`node --check src/*.js`) → 통과 (exit 0)
$ lint → 설정 없음
$ test (`node --test`) → 10/10 pass
$ `node .claude/hooks/lib/spec.js verify` → 11/11 통과
TDD: red.json 실패는 스텁의 `not implemented` 때문(기능 부재). RED 이후 테스트 sha1 동일.

## 수용 기준
C1~C11 모두 통과 (독립 확인 스크립트 + test/allocate.test.js).
추가 확인: `-0` 비율, total `-0`, 극단 double 비율(1e308, MIN_VALUE), `new Number(1)` → 모두 정상.

## 항목별 점수
- 요구 충족 (60%, 치명): 9 — 8개 규칙 모두 테스트로 확인. 감점: 테스트의 `ref` 가 구현과 로직이 비슷함 (C8 고정값·독립 스크립트가 보완).
- 경계 처리 (25%): 8 — `-0` 비율, 극단 double 비율 테스트 없음 (구현은 맞음).
- 단순성 (15%): 8 — 함수 하나 + `toScaled`. 감점: 테스트 내 `ref` 18줄, `src/allocate.js:3` 주석 오타("비입력" → "비음수").

가중 점수 = (9×60 + 8×25 + 8×15) / 100 = 8.6

## 고칠 것
불합격 사유 없음. 메모:
1. `test/allocate.test.js:55-60` — C5 에 `allocate(5,[-0,1])` → `[0,5]` 단언 추가 고려.
2. `src/allocate.js:3` — 주석 "비입력" → "비음수".

## 규칙 후보
- 없음
