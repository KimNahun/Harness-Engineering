# TDD 흐름 시연 (실제 출력)

`./scripts/demo-tdd.sh` 를 돌린 출력 그대로다. Claude 없이 훅만 부르고, 에이전트가 파일을 쓰는 순간은 훅 입력(JSON)으로 흉내 낸다. 막을지 말지는 실제 훅이 정한다.

```
### 0. 하네스 밖에서 소스를 바로 고치려 하면
✗ BLOCKED: src/slug.js
harness.json paths.source 안의 파일입니다. 직접 고치지 말고 /harness <요청> 으로 계획 → 생성 → 평가를 거치세요.

### 1. 계획: planner 가 기계로 확인할 기준을 쓴다
✓ spec.json

### 2. 테스트 단계: 소스는 닫혀 있고 테스트만 열린다
✗ BLOCKED: src/slug.js
harness.json paths.source 안의 파일입니다. 직접 고치지 말고 /harness <요청> 으로 계획 → 생성 → 평가를 거치세요.
지금은 테스트 작성 단계라 테스트 폴더만 쓸 수 있습니다.
✓ 쓰기 허용: test/slug.test.js
✓ RED 기록: 새 테스트 파일 1개, 테스트 실패 확인 (exit 1)
  test/slug.test.js

### 3. 생성 단계: 소스가 열리고 테스트는 잠긴다
✗ BLOCKED: test/slug.test.js
TDD: RED 때 쓴 테스트는 구현 단계에서 고칠 수 없습니다. 테스트가 아니라 구현을 고치세요.
테스트가 틀렸다고 판단되면 멈추고 사람에게 알리세요.
✓ 쓰기 허용: src/slug.js

### 4. 기준 확인: 말이 아니라 명령으로
✓ C1 소문자로 바꾸고 공백은 - 로
✓ C2 영문·숫자·- 외 문자는 지운다

2/2 통과

### 5. 셸로 테스트를 몰래 고치면 종료 게이트가 잡는다
게이트 실패 (tdd, 1/3): 끝내기 전에 고치세요.
$ TDD 규칙
RED 이후 테스트가 바뀌었습니다: test/slug.test.js
테스트가 아니라 구현을 고치세요. 테스트가 틀렸다면 사람에게 알리세요.
(stop-gate exit 2)

### 6. 원래 테스트로 되돌리면 통과
(stop-gate exit 0)
```
