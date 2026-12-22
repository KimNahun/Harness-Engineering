# 테스트 (RED)
파일: test/cart.test.js (node:test, 34개). 이름 앞에 기준 id.

| 기준 | 테스트 |
|---|---|
| C1 | 기본 계산 options 생략 / {} |
| C2 | 빈 items 는 모두 0 |
| C3 | items 비배열 TypeError |
| C4 | sku 검증·null 항목 TypeError |
| C5 | price RangeError / qty RangeError / price 0 허용 |
| C6 | 수량 합침 / 가격 충돌 RangeError |
| C7 | 10원 버림 / 최대 rate 한 장 / rate 1·50 |
| C8 | rate 오류(최대 장 아님 포함) / 단독 |
| C9 | fixed 합산 / percent 병행 / amount RangeError |
| C10 | 상한 subtotal / 상한 시 gold 0 |
| C11 | gold 3% / 1원 버림 / silver·GOLD·없음 |
| C12 | type TypeError / coupons 비배열 |
| C13 | 50000 / 49999 / 쿠폰 1원 / gold 후 미만 |
| C14 | freeship / 여러 장+다른 쿠폰 |
| C15 | 10억×1000 |
| C16 | 테스트 파일 존재와 통과는 구현 후 verify 로 확인 |

실패 출력: 전부 "Error: not implemented" (스텁이 던짐). 동작 부재로 인한 실패.
테스트로 못 다룬 기준: 없음 (C16 은 메타 기준).
