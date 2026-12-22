# 테스트 (test/csv.test.js, node:test)

테스트 이름이 `Cn ...` 으로 시작하며 기준 Cn 과 1:1 대응 (C1~C23). 각 테스트는 경계값(빈 값, BOM, 단독 \r, 큰 입력)을 포함.
C22 는 package.json test 스크립트 확인 + 파서 동작, C23 은 package.json 의존성/`require(` 부재 확인 + 파서 동작.

## 실패 요약
스텁이 `Error('not implemented')` 를 던져 전체 실패. 동작 부재로 인한 실패이며 import/문법 오류 아님.
(SyntaxError/RangeError/TypeError 기대 테스트는 "다른 예외" 로 실패.)

## 테스트로 못 다룬 것
없음. (header 가 true 가 아닌 truthy 값은 spec 에서 강제하지 않음.)
