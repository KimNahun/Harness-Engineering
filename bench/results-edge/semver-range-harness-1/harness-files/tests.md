# 테스트 (test/semver.test.js)
| 기준 | 테스트 이름 |
|---|---|
| C1~C11 | `C1 ...` ~ `C11 ...` (기준당 테스트 1개, spec.json verify 사례 전부 + 일부 추가) |
| C12 | 파일이 node:test 사용, 이름에 C1~C11 포함. npm test 통과/require 없음/의존성 없음은 구현 후 셸 확인 |

실패 요약: 스텁이 Error('not implemented') 를 던져 11개 전부 실패 (값 기대 불일치, TypeError 기대인데 Error).
테스트로 못 다룬 기준: C12 의 src require 검사·package.json 의존성 (verify 셸 명령으로 확인).
