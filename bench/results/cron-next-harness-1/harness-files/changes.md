## 바꾼 파일
- src/cron.js — nextRun 구현 (칸별 Set 파싱, 일 단위 순회, 400년 상한 후 RangeError)
## 수용 기준 확인
1~12. 통과 — `node --test` 15/15, `spec.js verify` 12/12
## 실행한 명령
$ node --test → 15 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 12/12 통과
## 남긴 것
- 테스트와 TASK.md 사이 모순 없음 (테스트 미수정).
- `a/n`(범위 없는 단일값+간격)은 RangeError 로 처리 (명세에 없는 문법).
- expr 가 문자열이 아니면 TypeError (권장안).
