판정: 합격
가중 점수: 8.8 / 10 (합격선 7.5)

## 명령 결과
- build 통과 · lint 없음 · test 13/13 통과 · spec.js verify 14/14 통과
- TDD: red.json exit 1 (스텁의 not implemented), 기능 부재로 인한 RED 확인

## 수용 기준
C1~C14 모두 통과

## 항목별 점수
- 요구 충족 (60%, 치명): 9 — 테스트가 verify 단언의 사본에 가깝고 `>=` 외 연산자의 프리릴리스 경우 테스트 없음
- 경계 처리 (25%): 8 — (a) `1.x.x` 가 TypeError (spec 가정은 허용), (b) 범위에 줄바꿈이 있으면 null 의 `m[1]` 접근에서 우연히 TypeError
- 단순성 (15%): 9 — `cmp(!a.length, !b.length)` 가 읽기 어려움
가중 점수 = (9×60 + 8×25 + 9×15)/100 = 8.75

## 고칠 것
1. src/semver.js:52 — `1.x.x` 허용 + C10 테스트 추가
2. src/semver.js:59 — 정규식 null 검사 후 명시적 TypeError
3. test/semver.test.js:96-104 — C11 에 `<1.2.3-rc` 등 비 `>=` 연산자 프리릴리스 경우 추가

## 규칙 후보
- 정규식 `exec` 결과는 null 검사 뒤에 쓴다. 틀린 입력은 우연한 런타임 오류가 아니라 명시적인 `TypeError` 로 거절한다.
