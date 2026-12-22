# 지도: 주문 금액 계산 (`total(items, options)`)

## 관련 파일
- src/cart.js:3 — `total(items, options)` 스텁 (`throw new Error('not implemented')`), `module.exports = { total }`
- TASK.md — 요구사항 전문
- harness.json — Node 20+, node:test, 외부 패키지 없음, tdd: true, source src/, tests test/, build `node --check src/*.js`, test `node --test`
- package.json — `"test": "node --test"`, 의존성 없음

## 흐름
입력 검증 → subtotal(같은 sku 합산) → 쿠폰(percent 최대 1장 → fixed 합계, subtotal 상한) → gold 3% → discount·배송비 → total

## 재사용할 것
- 없음. CommonJS, `'use strict'`, `module.exports = { total }` 형식 유지

## 테스트
- 기존 테스트 없음 (`test/.gitkeep` 만). `npm test` = `node --test`

## 못 찾은 것
- lint 명령 없음, rules 없음
