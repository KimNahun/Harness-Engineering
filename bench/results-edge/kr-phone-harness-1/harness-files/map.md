# 지도
## 관련 파일
- src/phone.js:3 — normalize(input) 스텁 (throw not implemented). 구현 대상.
- src/phone.js:7 — module.exports = { normalize }
- TASK.md — 요구사항 원문
- package.json — "test": "node --test", 외부 패키지 없음
## 테스트
- test/.gitkeep 만 있음. tdd: true.
## 모호한 지점 (planner 가 정할 것)
1. `+82 00...` 처럼 0이 여러 개면 하나만 지우고 형식 검사
2. `+82` 가 중간에 있으면(`010+82..`) TypeError?
3. 빈 문자열/무시 문자만 → TypeError?
4. `+` 가 `+82` 외 위치·형태(`+1`, `82` 만)일 때
