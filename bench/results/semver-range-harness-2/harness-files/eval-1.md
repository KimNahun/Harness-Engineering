판정: 합격
가중 점수: 8.8 / 10 (합격선 7.5)

## 명령 결과
- build 통과 / lint 없음 / test 통과 (16개, 실패 0) / spec.js verify 12/12

## 수용 기준
C1~C12 모두 통과

## 항목별 점수
- 요구 충족 (60%, 치명): 9 — C9 에 상한 쪽 프리릴리스 비교식(`<1.2.3-beta.3`)이 근거가 되는 테스트 없음
- 경계 처리 (25%): 8 — x 범위 경로(src/semver.js:54-58)에 Number.isSafeInteger 검사 없음: satisfies('1.2.3','9007199254740993.x') 가 TypeError 대신 false
- 단순성 (15%): 9 — test/semver.test.js:60 의 쓸모없는 우회식
계산: 9×0.60 + 8×0.25 + 9×0.15 = 8.75

## 고칠 것 (합격을 막지 않음)
1. src/semver.js:56-58 — x 범위 MAJOR·MINOR 가 MAX_SAFE_INTEGER 초과 시 TypeError
2. test/semver.test.js:60 — 우회식을 compare('1.0.0-a-b', '1.0.0-a') 로

## 규칙 후보
- 같은 숫자 검증(형식, MAX_SAFE_INTEGER)은 버전 파서와 범위 파서가 하나의 도우미를 함께 쓰게 해서 입력 경로마다 결과가 달라지지 않게 한다.
