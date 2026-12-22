판정: 불합격
가중 점수: 8.7 / 10 (합격선 7.5)

## 명령 결과
- `node --check src/*.js` → 통과
- lint → 설정 없음
- `node --test` / `npm test` → 통과 (13/13)
- `node .claude/hooks/lib/spec.js verify` → 실패 (1/13; C1–C12 실패)
- 스텁으로 되돌리면 13개 모두 실패 확인 (테스트가 구현에 의존)

## 수용 기준
C1–C12: verify 명령 결함으로 실패. `node --test ... test/` 의 디렉터리 인자를 Node 25 가 모듈로 읽어 MODULE_NOT_FOUND. 경로를 `test/phone.test.js` 로 바꾸면 전부 fail 0 으로 통과.
C13: 통과.

TDD: red.json 실패 이유는 `not implemented` (기능 없음). 테스트 sha1 이 RED 기록과 같음.

## 항목별 점수
- 요구 충족 (60, 치명): 9 — 기대값 상당수를 `fmt3` 헬퍼가 구현과 같은 방식으로 계산 (-1)
- 경계 처리 (25): 9 — `+82` + `02` 10자리, `+82 0 2…` 조합 테스트 없음 (-1)
- 단순성 (15): 7 — `src/phone.js:18,21,25` 의 `intl` 플래그는 죽은 조건; 테스트 헬퍼 `digits`·`fmt3`

## 고칠 것
1. `.harness/spec.json` C1–C12 verify: 디렉터리 인자 `test/` 를 `test/phone.test.js` 로 (planner/오케스트레이터 몫)
2. `src/phone.js:18,21,25`: `intl` 변수와 `!intl &&` 조건 삭제 (죽은 코드)
3. `test/phone.test.js:9-13`: `fmt3` 대신 리터럴 기대값 (test-writer 몫)

## 규칙 후보
- spec.json verify 명령에서 `node --test` 에 디렉터리를 넘기지 않는다. 파일 경로를 직접 주거나 경로 없이 `--test-name-pattern` 만 쓴다.
