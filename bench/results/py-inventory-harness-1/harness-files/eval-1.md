판정: 합격
가중 점수: 9.0 / 10 (합격선 7.5)

## 명령 결과
- build 통과, lint 미설정, test 36개 OK, spec.js verify 10/10
- TDD: RED 는 NotImplementedError 로 인한 실패, RED 이후 테스트 sha1 불변
- 뮤턴트 7개 모두 테스트가 잡음

## 수용 기준
C1~C10 모두 통과

## 항목별 점수
- 요구 충족 (60%, 치명): 9 — reserve/commit 에 큰 수 테스트 없음 (-1)
- 경계 처리 (25%): 9 — 잘못된 qty 로 기존 id 재시도 조합 미테스트 (-1, A4 상 결과 동일)
- 단순성 (15%): 9 — dict 3개, 헬퍼 하나. 상태 문자열 리터럴 비교가 흩어져 있음(메모)

## 고칠 것
불합격 사유 없음. 선택: 10**18 을 reserve·commit 한 뒤 on_hand·available 단언 테스트 추가.

## 규칙 후보
- 없음. (`__pycache__/` 가 추적 안 된 채 남음 → .gitignore 설정으로 막을 일)
