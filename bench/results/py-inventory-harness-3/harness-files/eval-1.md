판정: 합격
가중 점수: 9.2 / 10 (합격선 7.5)

## 명령 결과
- build (`python3 -m compileall -q app`) → 통과
- lint → 설정 없음
- test → 통과 (Ran 27 tests, OK)
- `spec.js verify` → 11/11 통과
- TDD: RED 원인은 스텁 NotImplementedError. RED 이후 테스트 파일 해시 동일. 변이 8종 모두 테스트가 잡음.

## 수용 기준
C1–C11 모두 통과.

## 항목별 점수
- 요구 충족 (60%, 치명): 9 — 모든 규칙·예외가 테스트로 확인됨. 감점: KeyError 경로 뒤 상태 불변 미확인 (`tests/test_inventory.py:132-135`, `:162-165`).
- 경계 처리 (25%): 9 — 0·음수·2.5·2.0·True·False·"3"·10**18·available==qty·모르는 sku. 같은 감점 사유.
- 단순성 (15%): 10 — dict 3개·상태 문자열·헬퍼 1개.

가중 점수 = (9×60 + 9×25 + 10×15) / 100 = 9.15

## 고칠 것
없음. 메모: 모르는 id 로 release/commit 후 상태 불변 확인을 더하면 더 단단해진다.

## 규칙 후보
- 없음
