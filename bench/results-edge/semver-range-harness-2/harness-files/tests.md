# 테스트 (RED)
파일: test/semver.test.js (node:test). 이름에 기준 id 포함.

| 기준 | 테스트 |
|---|---|
| C1~C12 | `C1 ...` ~ `C12 ...` 각각 하나 (spec.json verify 의 입력을 그대로 옮김) |
| C13 | `C13 export 는 compare, satisfies 만` (이건 스텁에서도 통과) |

실패 요약: 스텁이 `Error: not implemented` 를 던져 C1~C12 실패 (C13 제외).

테스트로 못 다룬 기준: C13 의 require/import 없음·package.json 의존성 없음 (grep verify 로 확인), C14 (이 파일 자체 + npm test).
