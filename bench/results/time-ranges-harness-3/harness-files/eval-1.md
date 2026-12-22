판정: 합격
가중 점수: 8.6 / 10 (합격선 7.5)

명령: build 통과 · test 18/18 · verify 15/15 · lint/e2e 없음
수용 기준 C1–C15 모두 통과.

항목별: 요구 충족 9 (60%, 치명) · 경계 처리 8 (25%) · 단순성 8 (15%)
계산: 5.4 + 2.0 + 1.2 = 8.6

## 고칠 것 (합격이라 필수 아님)
1. src/ranges.js:30 — `ranges.map(parse)` 가 희소 배열의 빈 칸을 건너뜀 → `Array.from(ranges, parse)`
2. test/ranges.test.js:104-113 — verify C15 를 되풀이하는 테스트
3. src/ranges.js:41 — 쓰이지 않는 2차 정렬 키

## 규칙 후보
- 없음
