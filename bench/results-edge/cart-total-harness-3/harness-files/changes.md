## 바꾼 파일
- src/cart.js — total(items, options) 구현 (검증 → subtotal → 쿠폰 → gold → 배송비). 정수 연산만 사용
## 수용 기준 확인
1~14. 통과 — `node .claude/hooks/lib/spec.js verify` 14/14, `npm test` 28 pass 0 fail
## 실행한 명령
$ node .claude/hooks/lib/spec.js verify → 14/14 통과
$ npm test → pass 28, fail 0
$ node --check src/*.js → 통과
## 남긴 것
- 가정 A1~A4 대로 구현 (coupons/쿠폰 비객체 TypeError, options 기본값 {}, 검사 순서 sku→price→qty, 빈 items 도 쿠폰 검증). 테스트 파일은 수정하지 않음
