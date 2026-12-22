## 바꾼 파일
- src/csv.js — 스텁을 상태 기계 파서(parseRows)와 header 변환(parseCsv)으로 교체
## 수용 기준 확인
1. 통과 — C1~C23 전부: `node --test` 23/23, `spec.js verify` 23/23
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 23 pass, 0 fail
$ node $H/spec.js verify → 23/23 통과
## 남긴 것
- 테스트 파일은 수정하지 않음. 열린 질문 7개는 명세의 추천안대로 구현.
