## 바꾼 파일
- src/cart.js — 스텁을 total(items, options) 구현으로 교체 (헬퍼 mergeItems, parseCoupons)
## 수용 기준 확인
1~17. 통과 — spec.js verify 17/17, node --test 34 pass / 0 fail
## 실행한 명령
$ node --check src/*.js → 통과
$ node --test → 34 pass, 0 fail
$ node .claude/hooks/lib/spec.js verify → 17/17 통과
## 남긴 것
- 테스트 파일은 수정하지 않음. 명세 밖 변경 없음.
- 빈 items 는 freeship 여부와 무관하게 shipping 0 (명세의 열린 질문 결정대로).
