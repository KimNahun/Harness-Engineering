## 바꾼 파일
- src/cron.js — nextRun 구현 (칸 파싱 → 허용 값 집합, 일 단위 탐색, 400*366일 상한 후 RangeError)
## 수용 기준 확인
1. C1~C13 통과 — `node $H/spec.js verify` 13/13, `node --test` 14개 통과
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 14 pass, 0 fail
$ node $H/spec.js verify → 13/13 통과
## 남긴 것
- 없음. 열린 질문은 명세의 추천안대로 구현 (a/n 은 RangeError, */n 은 OR 에서 제한으로 취급).
